import {createSynth,checkVoices} from './tts.mjs';
const root=new URL('../',import.meta.url);
const runtime=new URL('runtime/',root).href;
let synth,recognizer;
const note=message=>postMessage({message});

async function initVoice() {
  note('Đang mở hai giọng…');
  const ort=await import('../runtime/ort.wasm.min.mjs');
  ort.env.wasm.numThreads=1;
  ort.env.wasm.wasmPaths=runtime;
  const g2p=await import('../runtime/vi.mjs');
  const render=await createSynth(ort,g2p,async name=>{
    const response=await fetch(new URL('models/tts/'+name,root));
    if(!response.ok) throw Error('Chưa có tệp '+name);
    return new Uint8Array(await response.arrayBuffer());
  },(i,n)=>note('Đang mở mô hình · '+i+'/'+n));
  return render;
}

async function initRecognition() {
  note('Đang nạp PhoWhisper cho tiếng Việt…');
  const {pipeline,env}=await import('../runtime/transformers.min.js');
  env.allowRemoteModels=false;
  env.allowLocalModels=true;
  env.localModelPath=new URL('models/',root).href;
  env.useBrowserCache=false;
  env.backends.onnx.wasm.wasmPaths=runtime;
  env.backends.onnx.wasm.numThreads=1;
  return pipeline('automatic-speech-recognition','asr',{device:'wasm',dtype:'q8'});
}
self.onmessage=async({data})=>{
  try {
    if(data.action==='prepare') {
      synth??=await initVoice();
      // Reuse the silent readiness probes for instant audition in Live.
      const probes=await checkVoices(synth,n=>note('Đang kiểm tra giọng · '+n+'/2'),data.preview?'Xin chào.':'a');
      if(data.preview) postMessage({ready:true,samples:probes},[probes.NF.buffer,probes.NM1.buffer]);
      else postMessage({ready:true});
    } else if(data.action==='tts') {
      if(!synth) throw Error('Chưa chuẩn bị giọng đọc.');
      const pcm=await synth(data.text,data.voice,data.rate,(i,n)=>note('Đang tạo giọng · '+i+'/'+n));
      postMessage({pcm},[pcm.buffer]);
    } else if(data.action==='asr') {
      recognizer??=await initRecognition();
      note('Đang chép lời trên thiết bị…');
      const result=await recognizer(data.pcm,{language:'vi',task:'transcribe',chunk_length_s:25,stride_length_s:4});
      postMessage({text:result.text.trim()});
    } else throw Error('Tác vụ không hợp lệ.');
  } catch(e) { postMessage({error:String(e.message||e)}); }
};
