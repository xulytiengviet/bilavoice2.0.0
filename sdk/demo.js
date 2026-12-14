(()=>{'use strict';
const $=id=>document.getElementById(id),sdk=BilaVoice.create(),status=s=>$('status').textContent=s;let ir=null,url=null;
const run=fn=>async()=>{try{await fn();}catch(e){status((e.code?e.code+': ':'')+e.message);}};
function show(x){ir=x;$('output').textContent=JSON.stringify(x,null,2);return x;}
const make=()=>show(sdk.makeIR($('source').value,{input:$('kind').value}));
function restore(x){show(x);$('source').value=x.source.text;$('kind').value=x.source.kind;}
const allow=x=>x.source.kind!=='cvnss'||!x.ambiguities.length||confirm('Dùng ứng viên canonical?');
$('convert').onclick=run(()=>{make();status('IR OK');});$('restore').onclick=run(()=>{if(!ir)throw Error('Tạo IR trước');restore(sdk.restore(ir));status('Nguồn đã phục hồi');});
$('wav').onclick=run(()=>{const b=sdk.encodeWav(make());if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);$('audio').src=url;status('WAV dữ liệu, không phải tiếng nói');});
$('file').onchange=run(async()=>{if($('file').files[0])restore(await sdk.decodeWav($('file').files[0]));});
$('g2p').onclick=run(async()=>{const x=make();if(!allow(x))return;$('g2p').disabled=true;try{status('Nạp G2P…');show(await sdk.phonemize(x,{allowCanonical:true}));status('G2P OK');}finally{$('g2p').disabled=false;}});
function voices(){for(const id of ['male','female']){const el=$(id),old=el.value;el.replaceChildren(new Option('Chọn giọng',''));for(const v of sdk.listVoices())el.add(new Option(v.name,v.id));if([...el.options].some(x=>x.value===old))el.value=old;}}
async function speak(voice){const x=make();if(!allow(x))return;sdk.setVoices({male:$('male').value,female:$('female').value});await sdk.speak(x,{voice,allowCanonical:true});status('Đọc xong');}
$('voices').onclick=voices;globalThis.speechSynthesis?.addEventListener('voiceschanged',voices);voices();
$('speakM').onclick=run(()=>speak('male'));$('speakF').onclick=run(()=>speak('female'));$('stop').onclick=()=>sdk.stopSpeaking();
$('install').onclick=run(async()=>status(await sdk.installSTT()?'Gói sẵn sàng':'Cài thất bại'));$('listen').onclick=run(async()=>{status('Đang nghe…');const x=await sdk.recognize();restore(x.ir);status('STT: cần xác minh bản nhận dạng');});$('stopR').onclick=run(()=>sdk.stopRecognition());
make();if('serviceWorker'in navigator)navigator.serviceWorker.register('../sw.js').catch(e=>status('Offline cache: '+e.message));
})();