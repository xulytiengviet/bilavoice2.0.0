import {createEngine} from './ir.mjs';
import {makeWav,recoverWav} from './wav.mjs';
import {loadAudio,resetAudio,play,save} from './playback.mjs';
import {offline} from './offline.mjs';
import {createClient} from './client.mjs';

const $=id=>document.getElementById(id);
const all=query=>Array.from(document.querySelectorAll(query));
const input=$('source');
let engine,ir,decoded,voice='NF',kind='cqn',busy=false,stopWork,recording,timer;
let sources={};
const pressed=(group,value)=>all('[data-'+group+']').forEach(b=>
  b.setAttribute('aria-pressed',String(b.dataset[group]===value)));

function status(message,error=false) {
  $('status').textContent=message;
  $('status').classList.toggle('error',error);
}
function voiceState(state,text,detail='') {
  const pane=$('voiceState');
  pane.dataset.state=state;
  pane.title=detail;
  $('voiceText').textContent=text;
  $('voiceRetry').hidden=state!=='error';
  $('voiceProgress').hidden=state!=='loading';
}
const client=createClient({storage:offline(),voiceState,status});
$('voiceRetry').onclick=client.preload;
window.addEventListener('online',()=>{
  if($('voiceState').dataset.state==='error') client.preload();
});
client.preload();

window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  const install=$('install');
  install.hidden=false;
  install.onclick=async()=>{
    install.hidden=true;
    try {await event.prompt();}
    catch {status('Bạn có thể cài ứng dụng từ trình đơn Chrome.');}
  };
});
window.addEventListener('appinstalled',()=>{$('install').hidden=true;});

function show(view) {
  pressed('view',view);
  for(const id of ['listen','recover']) $(id).hidden=view!==id;
}
function lock(value) {
  busy=value;
  input.readOnly=busy||!engine;
  for(const b of all('[data-kind],[data-voice],[data-view],#rate,#resetRate,#clear,#useText,#pickIR,#pickSound,#read,#readAloud,#record,#lookup')) {
    b.disabled=busy||!engine;
  }
  $('generate').disabled=busy||!decoded?.cqn.trim()||decoded.cqn.length>2400;
  $('saveIR').disabled=busy||!ir||!input.value;
  $('cancel').hidden=!busy||!stopWork;
  $('generate').hidden=!$('cancel').hidden;
  $('read').disabled=busy||!decoded?.cqn.trim();
}
function lookup() {
  const choices=engine.candidates($('phone').value.trim(),$('profile').value);
  $('choices').textContent=choices.map(r=>r.cqn+' ('+r.code+')').join(' · ')||'Chưa có cách viết trong bảng đã chọn.';
}
function refresh(text,mode=kind,reset=true) {
  if(!engine) return;
  const next=engine.encode(text,mode),result=engine.decode(next);
  if(reset) sources={};
  sources[mode]=text;
  ir=next; decoded=result; kind=mode;
  if(input.value!==text) input.value=text;
  pressed('kind',kind);
  resetAudio();
  $('original').hidden=true;
  $('count').textContent=text.length.toLocaleString('vi')+' ký tự';
  $('otherTitle').textContent=kind==='cqn'?'CVNSS4.0':'Quốc ngữ';
  $('other').textContent=kind==='cqn'?decoded.cvnss:decoded.cqn;
  const tokens=decoded.tokens,unknown=tokens.filter(r=>!r.phone);
  const aliases=tokens.filter(r=>r.codec_status&&r.codec_status!=='exact');
  $('coverage').textContent=(tokens.length-unknown.length)+' / '+tokens.length+' có âm vị';
  $('phones').replaceChildren(...tokens.slice(0,160).map(row=>{
    const b=document.createElement('button');
    b.textContent=row.phone||row.cqn;
    b.title=[row.cqn,row.code,row.reading_status].join(' · ');
    b.disabled=!row.phone;
    b.onclick=()=>{
      $('reverse').open=true;
      $('profile').value=row.reading_status==='vi_N'?'vi_N':'SEA';
      $('phone').value=row.phone;
      lookup();
      $('reverse').scrollIntoView({block:'nearest'});
    };
    return b;
  }));
  const warnings=[];
  if(tokens.length>160) warnings.push('Chỉ hiển thị 160 mục đầu. IR giữ đủ các mục.');
  if(unknown.length) warnings.push('Mục màu cam thiếu âm vị B27. IR giữ nguyên chữ hoặc mã. Giọng đọc có thể sai.');
  if(aliases.length) warnings.push('Có mã thay đổi khi mã hóa lại từ Quốc ngữ. Hãy giữ IR để tránh mất mã.');
  $('warnings').textContent=warnings.join(' ');
  $('warnings').hidden=!warnings.length;
  if(decoded.cqn.length>2400) status('Đọc tối đa 2.400 ký tự Quốc ngữ. Tệp IR lưu tối đa 12.000 ký tự.',true);
  else status('Đọc trên thiết bị · WAV 24 kHz');
  lock(busy);
}

function infer(data) {
  const controller=new AbortController();
  stopWork=()=>controller.abort();
  lock(true);
  return client.run(data,controller.signal);
}
async function task(work) {
  if(busy) return;
  $('audio').pause();
  lock(true);
  try {await work();}
  catch(e) {status(e.message,e.name!=='AbortError');}
  finally {stopWork=undefined;lock(false);}
}
function generate() {
  return task(async()=>{
    status('Đang tạo giọng đọc…');
    const {pcm}=await infer({action:'tts',text:decoded.cqn,voice,rate:Number($('rate').value)});
    stopWork=undefined;
    lock(true);
    const wav=await makeWav(pcm,ir);
    if((await recoverWav(wav,engine)).source!==decoded.source) throw Error('Lỗi khôi phục văn bản.');
    loadAudio(wav);
    status('Đã tạo giọng '+(voice==='NF'?'nữ':'nam')+' · WAV 24 kHz đã kiểm tra khôi phục.');
    play();
  });
}
$('generate').onclick=generate;
$('cancel').onclick=()=>stopWork?.();
$('saveIR').onclick=()=>save(JSON.stringify(ir),'application/json','ir.json');

async function recognize(blob) {
  if(!blob.size||blob.size>32*1024*1024) throw Error('Chọn tệp âm thanh từ 1 byte đến 32 MiB.');
  $('transcript').hidden=true;
  status('Đang giải mã âm thanh…');
  const ctx=new AudioContext({sampleRate:16000});
  let data;
  try {data=await ctx.decodeAudioData(await blob.arrayBuffer());}
  finally {await ctx.close();}
  if(data.duration>300) throw Error('Tệp dài quá 5 phút.');
  const pcm=new Float32Array(data.length);
  for(let c=0;c<data.numberOfChannels;c++) {
    const channel=data.getChannelData(c);
    for(let i=0;i<pcm.length;i++) pcm[i]+=channel[i]/data.numberOfChannels;
  }
  if(!pcm.some(x=>Math.abs(x)>.002)) throw Error('Không có tín hiệu nghe được.');
  const {text}=await infer({action:'asr',pcm});
  if(!text) throw Error('Chưa nhận ra lời nói.');
  $('transcript').hidden=false;
  $('transcribed').textContent=text;
  status('Đã chép lời bằng PhoWhisper. Vui lòng kiểm tra nội dung.');
}
$('record').onclick=async()=>{
  if(recording) {if(recording.state==='recording') recording.stop();return;}
  if(busy) return;
  let stream;
  lock(true);
  $('audio').pause();
  try {
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    const parts=[];
    recording=new MediaRecorder(stream);
    const finish=()=>{
      clearTimeout(timer);
      stream.getTracks().forEach(t=>t.stop());
      recording=undefined;
      $('record').querySelector('span').textContent='Ghi âm';
      lock(false);
    };
    recording.ondataavailable=e=>parts.push(e.data);
    recording.onerror=()=>{recording.onstop=null;finish();status('Không ghi được âm thanh.',true);};
    recording.onstop=()=>{
      const blob=new Blob(parts,{type:recording.mimeType});
      finish();
      task(()=>recognize(blob));
    };
    recording.start();
    $('record').querySelector('span').textContent='Dừng và chép lời';
    $('record').disabled=false;
    status('Đang ghi âm, tự dừng sau 60 giây.');
    timer=setTimeout(()=>recording?.stop(),60000);
  } catch {
    stream?.getTracks().forEach(t=>t.stop());
    recording=undefined;
    lock(false);
    status('Chrome cần quyền dùng micro và kết nối HTTPS hoặc localhost.',true);
  }
};
$('useText').onclick=()=>{refresh($('transcribed').textContent,'cqn');show('write');};
async function restore(file) {
  if(file.size>32*1024*1024) throw Error('Tệp lớn hơn 32 MiB.');
  const bytes=new Uint8Array(await file.arrayBuffer());
  const json=/\.json$/i.test(file.name);
  const sourceIR=json?JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)):null;
  const result=json?engine.decode(sourceIR):await recoverWav(bytes,engine);
  refresh(result.source,(sourceIR??result.ir).kind);
  if(!json) loadAudio(bytes);
  status('Đã khôi phục nguyên văn. Tải TXT để giữ cả kiểu xuống dòng gốc.');
  $('original').hidden=false;
  $('original').onclick=()=>save(result.source,'text/plain;charset=utf-8','txt');
}
for(const type of ['Sound','IR']) {
  const picker=$('file'+type);
  $('pick'+type).onclick=()=>picker.click();
  picker.onchange=()=>{
    const file=picker.files[0];
    picker.value='';
    if(file) task(()=>type==='Sound'?recognize(file):restore(file));
  };
}
for(const b of all('[data-view]')) b.onclick=()=>show(b.dataset.view);
for(const b of all('[data-kind]')) b.onclick=()=>{
  const next=b.dataset.kind;
  if(kind===next) return;
  try {refresh(sources[next]??decoded[next],next,false);}
  catch(e) {status(e.message,true);}
};
for(const b of all('[data-voice]')) b.onclick=()=>{
  if(voice===b.dataset.voice) return;
  voice=b.dataset.voice;
  pressed('voice',voice);
  savePreferences();
  resetAudio();
};
// Only save controls. Never persist the user's text or audio.
const settingsKey='BilaVoice:voice-settings:1';
function savePreferences() {
  try {localStorage.setItem(settingsKey,JSON.stringify([voice,$('rate').value]));} catch {}
}
function rateChanged() {
  $('speed').value=Number($('rate').value).toLocaleString('vi')+'×';
  resetAudio();
}
try {
  const [id,rate]=JSON.parse(localStorage.getItem(settingsKey)||'[]');
  if(['NF','NM1'].includes(id)) voice=id;
  if(Number(rate)>=.75&&Number(rate)<=1.4) $('rate').value=rate;
} catch {}
pressed('voice',voice);
rateChanged();
$('rate').oninput=rateChanged;
$('rate').onchange=savePreferences;
$('resetRate').onclick=()=>{$('rate').value=1;rateChanged();savePreferences();};
$('clear').onclick=()=>{refresh('');input.focus();};
input.oninput=()=>{
  try {refresh(input.value);}
  catch(e) {resetAudio();ir=decoded=null;lock(false);status(e.message,true);}
};
$('lookup').onclick=lookup;
$('copyText').onclick=async()=>{
  try {await navigator.clipboard.writeText($('other').textContent);status('Đã sao chép.');}
  catch {status('Hãy chọn và sao chép văn bản thủ công.',true);}
};
$('read').onclick=()=>{
  $('article').replaceChildren(...decoded.cqn.split(/\r?\n/).map(line=>{
    const p=document.createElement('p');p.textContent=line;return p;
  }));
  $('studio').hidden=true;
  $('reader').hidden=false;
  $('readAloud').disabled=$('generate').disabled&&$('wav').disabled;
  window.scrollTo(0,0);
};
$('closeReader').onclick=()=>{$('studio').hidden=false;$('reader').hidden=true;};
$('readAloud').onclick=async()=>{
  if(!$('wav').disabled) return play();
  $('closeReader').click();
  await generate();
  if(!$('wav').disabled) $('read').click();
};
document.addEventListener('keydown',event=>{
  if(event.isComposing||event.repeat||event.altKey) return;
  if(event.key==='Enter'&&(event.ctrlKey||event.metaKey)) {
    event.preventDefault();
    const button=$('reader').hidden?$('generate'):$('readAloud');
    if(!button.disabled) button.click();
  } else if(event.key==='Escape') {
    if(stopWork) stopWork();
    else if(recording?.state==='recording') $('record').click();
    else if(!$('reader').hidden) $('closeReader').click();
    else $('audio').pause();
  }
});
lock(true);
try {
  const response=await fetch('./data/registry-v1.tsv');
  if(!response.ok) throw Error('Thiếu bảng B27.');
  engine=await createEngine(globalThis.CVNSSConverter,await response.text());
  refresh(input.value);
  lock(false);
  lookup();
} catch(e) {status('Không nạp được dữ liệu. Hãy mở qua HTTPS hoặc localhost. '+e.message,true);}
