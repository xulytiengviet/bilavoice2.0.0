// Explicit provider and language allowlist. Never select an unspecified OS voice.
export function googleVoice(voices=[]) {
  return voices.filter(v=>/^vi(?:[-_]|$)/i.test(v.lang||'') &&
    /^Google(?:\s|$)/i.test(v.name||'') && !/microsoft|azure/i.test(v.name+' '+v.voiceURI))
    .sort((a,b)=>Number(/natural|premium|enhanced|neural/i.test(b.name))-Number(/natural|premium|enhanced|neural/i.test(a.name)) || Number(!!b.default)-Number(!!a.default))[0] || null;
}
export function createGoogleOutput(host=globalThis) {
  const engine=host.speechSynthesis;
  let active=null;
  const voice=()=>googleVoice(engine?.getVoices()||[]);
  function stop() {
    if(!active)return;
    const job=active;active=null;clearTimeout(job.timer);job.resolve();engine.cancel();
  }
  function play(text,rate=1) {
    const selected=voice();
    if(!selected||!host.SpeechSynthesisUtterance)return Promise.reject(Error('Không có giọng Google tiếng Việt. Chọn Nam/Nữ V-TTS.'));
    stop();
    return new Promise((resolve,reject)=>{
      const u=new host.SpeechSynthesisUtterance(String(text));
      u.voice=selected;u.lang=selected.lang;u.rate=rate;u.pitch=1;u.volume=1;
      const job={resolve,timer:null,u};active=job;
      const finish=error=>{
        if(active!==job)return;
        active=null;clearTimeout(job.timer);
        if(error)reject(Error(error));else resolve();
      };
      u.onend=()=>finish();
      u.onerror=e=>finish('Giọng Google: '+(e.error||'không phát được')+'. Chọn Nam/Nữ V-TTS nếu lỗi tiếp diễn.');
      job.timer=setTimeout(()=>{finish('Giọng Google không phản hồi. Chọn Nam/Nữ V-TTS.');engine.cancel();},Math.max(15000,Math.min(90000,text.length*180)));
      try{engine.speak(u);}catch(e){finish(e.message);}
    });
  }
  return {voice,play,stop};
}
