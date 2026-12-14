(()=>{'use strict';const $=id=>document.getElementById(id);if(new URLSearchParams(location.search).get('receiver')!=='1')return;const P=globalThis.BilaEdgeLink;let link=null,listener=null,busy=false;
$('receiverPanel').hidden=false;const status=s=>$('receiverStatus').textContent=s;
function close(){const old=link;link=null;old?.close();listener?.({type:'bila-stop'});status('Đã ngắt kết nối.');}
globalThis.BilaEdgeReceiver={send(m){return !!link?.send(m);},listen(fn){listener=fn;},get connected(){return !!link?.connected;}};
function run(fn){return async()=>{if(busy)return;busy=true;try{await fn();}catch(e){status(e.message);}finally{busy=false;}};}
$('edgeAnswer').onclick=run(async()=>{close();const p=P.create({onState:s=>{if(link!==p)return;status(s==='open'?'Đã kết nối Chrome. Chọn giọng, đồng ý online và bấm nghe thử.':'Cầu nối: '+s);if(s!=='open')listener?.({type:'bila-stop'});},onMessage:m=>{if(link!==p)return;if(['bila-config','bila-stop','bila-speak'].includes(m.type))listener?.(m);}});link=p;$('edgeResponse').value=await p.answer($('edgeOffer').value);status('Copy mã phản hồi và dán lại vào Chrome.');});
$('edgeCopy').onclick=run(async()=>{await navigator.clipboard.writeText($('edgeResponse').value);status('Đã sao chép mã phản hồi.');});$('edgeClose').onclick=close;window.addEventListener('pagehide',close);
})();