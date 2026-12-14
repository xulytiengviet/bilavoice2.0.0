// Use installed/exposed browser voices only. Prefer Google; reject Microsoft/Azure.
export function browserVoice(voices=[]) {
  const isGoogle=v=>/^Google(?:\s|$)/i.test(v.name||'');
  const isNatural=v=>/natural|premium|enhanced|neural/i.test(v.name||'');
  return voices.filter(v=>/^vi(?:[-_]|$)/i.test(v.lang||'') &&
    !/microsoft|azure|hoai\s*my|nam\s*minh/i.test((v.name||'')+' '+(v.voiceURI||'')))
    .sort((a,b)=>Number(isGoogle(b))-Number(isGoogle(a)) ||
      Number(isNatural(b))-Number(isNatural(a)) || Number(!!b.default)-Number(!!a.default))[0]||null;
}
export function createBrowserOutput(host=globalThis) {
  const engine=host.speechSynthesis;
  let active=null;
  const voice=()=>browserVoice(engine?.getVoices()||[]);
  function stop() {
    if(!active)return;
    const job=active;active=null;clearTimeout(job.timer);job.resolve();engine.cancel();
  }
  function play(text,rate=1) {
    const selected=voice();
    if(!selected||!host.SpeechSynthesisUtterance)return Promise.reject(Error('Không có giọng tiếng Việt phù hợp trong trình duyệt.'));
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
      u.onerror=e=>finish('Giọng trình duyệt: '+(e.error||'không phát được')+'.');
      job.timer=setTimeout(()=>{finish('Giọng trình duyệt không phản hồi.');engine.cancel();},Math.max(15000,Math.min(90000,text.length*180)));
      try{engine.speak(u);}catch(e){finish(e.message);}
    });
  }
  return {voice,play,stop};
}
