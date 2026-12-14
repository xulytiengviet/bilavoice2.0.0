// One background bootstrap per tab. Foreground work may be cancelled independently.
export function createClient({storage,voiceState,status,onSamples,timeoutMs=180000,spawn=()=>new Worker(
  new URL('./worker.mjs',import.meta.url),{type:'module'})}) {
  // TTS and ASR keep independent sessions. A microphone error must not evict both voices.
  function channel() {
    let worker,pending,timer;
    function arm() {
      clearTimeout(timer);
      timer=setTimeout(()=>close(Error('Bộ xử lý giọng không phản hồi. Hãy thử lại.')),timeoutMs);
    }
    function close(reason) {
      clearTimeout(timer);
      worker?.terminate();
      worker=undefined;
      pending?.reject(reason);
      pending=undefined;
    }
    function send(data,progress) {
      return new Promise((resolve,reject)=>{
        if(pending) throw Error('Bộ xử lý đang bận.');
        if(!worker) {
          worker=spawn();
          const current=worker;
          current.onerror=current.onmessageerror=()=>{
            if(worker===current) close(Error('Không khởi động được bộ xử lý giọng nói.'));
          };
          current.onmessage=({data:result})=>{
            if(worker!==current||!pending) return;
            if(result.message) {arm();return pending.progress(result.message);}
            if(result.error) return close(Error(result.error));
            clearTimeout(timer);
            pending.resolve(result);
            pending=undefined;
          };
        }
        pending={resolve,reject,progress};
        arm();
        try {worker.postMessage(data,data.pcm?[data.pcm.buffer]:[]);}
        catch(error) {close(error);}
      });
    }
    return {send,close};
  }
  const speech=channel(),asr=channel();
  let warm,ready=false;
  function prepare() {
    if(warm) return warm;
    voiceState('loading','Đang chuẩn bị hai giọng…');
    const request={action:'prepare'};
    if(onSamples) request.preview=true;
    warm=storage.then(()=>speech.send(request,text=>voiceState('loading',text)))
      .then(({ready: confirmed,samples})=>{
        if(confirmed!==true) throw Error('Bộ xử lý chưa xác nhận hai giọng.');
        if(onSamples) {
          const valid=pcm=>pcm instanceof Float32Array&&pcm.length>4800&&
            pcm.every(Number.isFinite)&&pcm.some(x=>Math.abs(x)>.001);
          if(typeof samples?.phrase!=='string'||!samples.phrase.trim()||
             !valid(samples.NF)||!valid(samples.NM1)||
             (samples.NF.length===samples.NM1.length&&samples.NF.every((x,i)=>x===samples.NM1[i])))
            throw Error('Chưa nhận được hai tín hiệu giọng hợp lệ.');
          onSamples(samples);
        }
        ready=true;
        voiceState('ready','Cả hai giọng đã sẵn sàng');
      }).catch(error=>{
        speech.close(error);
        warm=undefined;
        ready=false;
        voiceState('error','Chưa nạp được giọng',error.message);
        throw error;
      });
    return warm;
  }
  // Preloading is optional for editing and ASR. A failed attempt can always be retried.
  function preload() {prepare().catch(()=>{});}
  function run(data,signal) {
    const tts=data.action==='tts';
    const target=tts?speech:asr;
    return new Promise((resolve,reject)=>{
      let sent=false;
      const cancel=()=>{
        const error=new DOMException('Đã dừng.','AbortError');
        if(sent) {
          target.close(error);
          if(tts) {warm=undefined;ready=false;preload();}
        }
        reject(error);
      };
      if(signal.aborted) return cancel();
      signal.addEventListener('abort',cancel,{once:true});
      async function start() {
        if(tts) {
          if(!ready) status('Đã nhận yêu cầu. Sẽ đọc ngay khi giọng sẵn sàng.');
          await prepare();
        }
        if(signal.aborted) return;
        sent=true;
        return target.send(data,status);
      }
      start().then(resolve,error=>{
        if(tts&&sent&&!signal.aborted) {
          ready=false;
          warm=undefined;
          voiceState('error','Cần nạp lại giọng',error.message);
        }
        reject(error);
      }).finally(()=>signal.removeEventListener('abort',cancel));
    });
  }
  return {preload,run};
}
