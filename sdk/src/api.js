/* BilaVoice SDK 1.0.0 · Long Ngo · MIT */
const I=mods.speech,C=mods.core,V=mods.converter,G=mods.g2p;
const VERSION='1.0.0';
class BilaError extends Error{constructor(code,message){super(message);this.name='BilaVoiceError';this.code=code;}}
const fail=(c,m)=>{throw new BilaError(c,m);};
let engine=null;
function loadG2P(){if(!engine)engine=G.loadG2P().catch(e=>{engine=null;throw e;});return engine;}
function create({offlineOnly=true,voices={}}={}){
 let slots={male:voices.male||'',female:voices.female||''},tts=null,stt=null,starting=false;
 const R=()=>globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
 const nativeVoices=()=>Array.from(globalThis.speechSynthesis?.getVoices()||[]).filter(v=>/^vi(?:-|$)/i.test(v.lang)&&(!offlineOnly||v.localService));
 const listVoices=()=>nativeVoices().map(v=>({id:v.voiceURI,name:v.name,lang:v.lang,local:!!v.localService}));
 function setVoices(v){if(!v?.male||!v?.female||v.male===v.female)fail('VOICE_SLOTS','Chọn hai giọng khác nhau');const ids=listVoices().map(x=>x.id);if(!ids.includes(v.male)||!ids.includes(v.female))fail('VOICE_UNAVAILABLE','Giọng chưa khả dụng');slots={male:v.male,female:v.female};return {...slots};}
 const makeIR=(text,{input='cqn'}={})=>I.g2p(text,input),restore=I.p2g;
 const read=v=>typeof v==='string'?makeIR(v):restore(v);
 function readable(v,allowCanonical){const ir=read(v);if(ir.source.kind==='cvnss'&&ir.ambiguities.length&&!allowCanonical)fail('AMBIGUOUS_CVNSS','Cần xác nhận ứng viên canonical');return ir;}
 async function phonemize(v,{allowCanonical=false}={}){const ir=readable(v,allowCanonical),g=await loadG2P();return {...ir,phonemes:g.phonemize(ir.unicode),phonemeSource:g.source};}
 const encodeWav=v=>new Blob([I.toWav(read(v))],{type:'audio/wav'});
 async function decodeWav(v){if(v instanceof Blob){if(v.size>9*1024*1024)fail('WAV_SIZE','WAV quá lớn');v=await v.arrayBuffer();}else if(ArrayBuffer.isView(v)){if(v.byteLength>9*1024*1024)fail('WAV_SIZE','WAV quá lớn');v=v.buffer.slice(v.byteOffset,v.byteOffset+v.byteLength);}return I.fromWav(v);}
 function speak(v,{voice='female',rate=1,pitch=1,allowCanonical=false}={}){
  if(!['male','female'].includes(voice))fail('VOICE_SLOT','Chỉ male hoặc female');
  const ir=readable(v,allowCanonical),s=globalThis.speechSynthesis;
  if(!s||!globalThis.SpeechSynthesisUtterance)fail('TTS_UNAVAILABLE','TTS không khả dụng');
  if(!slots.male||!slots.female||slots.male===slots.female)fail('VOICE_SLOTS','Cấu hình hai giọng trước');
  const selected=nativeVoices().find(x=>x.voiceURI===slots[voice]);if(!selected)fail('VOICE_UNAVAILABLE','Giọng không khả dụng');
  if(!ir.unicode.trim()||!Number.isFinite(rate)||rate<.5||rate>2||!Number.isFinite(pitch)||pitch<0||pitch>2)fail('TTS_ARGUMENT','Tham số TTS lỗi');
  if(tts||s.speaking||s.pending)fail('TTS_BUSY','Đang đọc');
  return new Promise((resolve,reject)=>{const u=new SpeechSynthesisUtterance(ir.unicode);u.lang='vi-VN';u.voice=selected;u.rate=rate;u.pitch=pitch;
   const done=e=>{if(tts?.u!==u)return;tts=null;e?reject(e):resolve({status:'ended',voice});};tts={u,done};u.onend=()=>done();u.onerror=e=>done(new BilaError('TTS_FAILED',e.error||'TTS lỗi'));try{s.speak(u);}catch(e){done(e);}
  });
 }
 function stopSpeaking(){if(!tts)return false;tts.done(new BilaError('ABORTED','Đã dừng TTS'));speechSynthesis.cancel();return true;}
 const localOpts={langs:['vi-VN'],processLocally:true};
 async function localSTTStatus(){return R()?.available?R().available(localOpts):'unsupported';}
 async function installSTT(){const r=R();if(!r?.install||!r?.available)fail('STT_LOCAL_UNAVAILABLE','Không hỗ trợ STT local');const s=await localSTTStatus();if(s==='available')return true;if(s==='unavailable')fail('STT_LOCAL_UNAVAILABLE','Không có gói vi-VN');return r.install(localOpts);}
 async function recognize(){
  const cls=R();if(!cls)fail('STT_UNAVAILABLE','STT không khả dụng');if(stt||starting)fail('STT_BUSY','Micro đang chạy');starting=true;
  try{const r=new cls();r.lang='vi-VN';r.continuous=false;r.interimResults=false;r.maxAlternatives=1;
   if(offlineOnly){if(!('processLocally'in r)||await localSTTStatus()!=='available')fail('STT_LOCAL_UNAVAILABLE','Gói STT vi-VN chưa sẵn sàng; không fallback cloud');r.processLocally=true;}
   return new Promise((resolve,reject)=>{const done=(e,v)=>{if(stt?.r!==r)return;stt=null;e?reject(e):resolve(v);};stt={r,done};
    r.onresult=e=>{try{const a=e.results[0][0];done(null,{text:a.transcript,confidence:Number.isFinite(a.confidence)?a.confidence:null,ir:makeIR(a.transcript),exact:false});}catch(err){done(err);}};
    r.onerror=e=>done(new BilaError('STT_FAILED',e.error||'STT lỗi'));r.onend=()=>done(new BilaError('STT_NO_RESULT','Không có kết quả'));try{r.start();}catch(e){done(e);}
   });
  }finally{starting=false;}
 }
 function stopRecognition(){if(!stt)return false;stt.r.stop();return true;}
 function abortRecognition(){if(!stt)return false;const a=stt;a.done(new BilaError('ABORTED','Đã hủy STT'));a.r.abort();return true;}
 function capabilities(){return {version:VERSION,irSchema:I.schema,offlineOnly,maxUtf8Bytes:I.MAX,tts:!!globalThis.speechSynthesis,stt:!!R(),localSTT:!!R()?.available,wasm:typeof WebAssembly!=='undefined',secureContext:globalThis.isSecureContext===true,voices:listVoices()};}
 async function request(route,body,{baseURL,token,contentType='application/json',signal}={}){
  if(offlineOnly)fail('NETWORK_DISABLED','Cần offlineOnly:false để gọi server');
  if(!baseURL)fail('SERVER_URL','Cần baseURL');
  const base=new URL(baseURL,globalThis.location?.href);
  if(base.username||base.password||!['https:','http:'].includes(base.protocol)||base.protocol==='http:'&&!['localhost','127.0.0.1','[::1]'].includes(base.hostname))fail('SERVER_URL','Chỉ HTTPS hoặc loopback');
  const headers={'Content-Type':contentType};if(token)headers.Authorization='Bearer '+token;
  const res=await fetch(new URL(route,base),{method:'POST',headers,body,signal,redirect:'error',cache:'no-store'});if(!res.ok)fail('SERVER_HTTP','Server HTTP '+res.status);return res;
 }
 async function transcribe(audio,opts={}){if(!(audio instanceof Blob)||!audio.size)fail('ASR_AUDIO','Cần Blob WAV/MP3');const p=opts.provider||'whisper';if(!['whisper','gemini'].includes(p))fail('ASR_PROVIDER','Provider lỗi');const data=await(await request('/api/transcribe?provider='+p,audio,{...opts,contentType:audio.type||'audio/wav'})).json();if(typeof data.text!=='string')fail('ASR_RESPONSE','Thiếu transcript');return {...data,ir:makeIR(data.text),exact:false};}
 async function synthesize(v,opts={}){const voice=opts.voice||'female';if(!['male','female'].includes(voice))fail('VOICE_SLOT','Chỉ male hoặc female');const ir=readable(v,opts.allowCanonical);return(await request('/api/speech',JSON.stringify({text:ir.unicode,voice}),opts)).blob();}
 return Object.freeze({offlineOnly,capabilities,listVoices,setVoices,makeIR,g2p:makeIR,p2g:restore,restore,phonemize,loadG2P,encodeWav,decodeWav,speak,stopSpeaking,localSTTStatus,installSTT,recognize,stopRecognition,abortRecognition,transcribe,synthesize});
}
return Object.freeze({VERSION,IR_SCHEMA:I.schema,MAX_UTF8_BYTES:I.MAX,create,Error:BilaError,fromCqn:V.fromCqn,fromCvss:V.fromCvss,inspectWord:V.inspectWord,audit:V.audit,makeIR:(text,{input='cqn'}={})=>I.g2p(text,input),restore:I.p2g,base27:Object.freeze({pack:I.pack,unpack:I.unpack,toTrits:C.symbolsToTrits,fromTrits:C.tritsToSymbols})});
