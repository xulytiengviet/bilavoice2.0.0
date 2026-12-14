const $=id=>document.getElementById(id);
const audio=$('audio'),canvas=$('wave'),ctx=canvas.getContext('2d');
let peaks,url,bytes;
const format=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
export function save(content,type,name) {
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([content],{type}));
  a.download='BilaVoice.'+name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function paint() {
  const fraction=audio.duration?audio.currentTime/audio.duration:0;
  const n=175,h=canvas.height;
  ctx.clearRect(0,0,canvas.width,h);
  for(let i=0;i<n;i++) {
    const x=i/n;
    const demo=.09+(.4+.38*Math.sin(i*.139))*(.56+.42*Math.cos(i*2.19))*Math.sin(Math.PI*x);
    const bar=peaks?Math.min(h-4,Math.max(4,peaks[i]*h*1.3)):h*demo;
    ctx.fillStyle=peaks?(x<fraction?'#fcfdff':'#69c4ff'):'#567595';
    ctx.fillRect(x*canvas.width,(h-bar)/2,4.8,bar);
  }
  $('seek').value=Math.round(fraction*1000);
  $('time').textContent=format(audio.currentTime||0)+' / '+format(audio.duration||0);
}
export function resetAudio() {
  if(url) {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    URL.revokeObjectURL(url);
  }
  url=bytes=peaks=undefined;
  $('play').disabled=$('seek').disabled=$('wav').disabled=true;
  paint();
}
export function loadAudio(wav) {
  resetAudio();
  bytes=wav;
  const view=new DataView(wav.buffer,wav.byteOffset,wav.byteLength);
  const n=view.getUint32(40,true)/2;
  peaks=new Float32Array(175);
  for(let i=0;i<n;i++) {
    const j=Math.floor(i*peaks.length/n);
    peaks[j]=Math.max(peaks[j],Math.abs(view.getInt16(44+i*2,true)/32768));
  }
  url=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));
  audio.src=url;
  $('play').disabled=$('seek').disabled=$('wav').disabled=false;
  paint();
}
export function play() {
  if(audio.paused) audio.play().catch(()=>{$('status').textContent='Nhấn nút phát để nghe.';});
  else audio.pause();
}
function playState() {
  $('play').setAttribute('aria-label',audio.paused?'Phát âm thanh':'Tạm dừng');
  $('play').querySelector('path').setAttribute('d',audio.paused?'M7 4v16l13-8z':'M6 4h4v16H6zm8 0h4v16h-4z');
  $('readAloud').textContent=audio.paused?'Đọc bằng BilaVoice':'Tạm dừng';
}
for(const event of ['pause','play','ended']) audio.addEventListener(event,playState);
for(const event of ['timeupdate','loadedmetadata']) audio.addEventListener(event,paint);
$('play').onclick=play;
$('seek').oninput=()=>{if(audio.duration) audio.currentTime=audio.duration*Number($('seek').value)/1000;};
$('wav').onclick=()=>save(bytes,'audio/wav','wav');
