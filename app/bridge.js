(()=>{'use strict';const $=id=>document.getElementById(id),status=s=>$('status').textContent=s,P=globalThis.BilaEdgeLink;let link=null,ready=false,busy=false;const q=new URLSearchParams(location.search);let cfg={type:'bila-config',profile:q.get('profile')==='namminh'?'namminh':'hoaimy',consent:q.get('online')==='1'};
$('receiverUrl').value=new URL('voice.html?v=1.3.0&receiver=1&profile='+cfg.profile,location.href).href;
function parent(m){window.opener?.postMessage(m,location.origin);}
function fail(s){ready=false;status(s);parent({type:'bila-voice-disabled'});}
function close(){const old=link;link=null;ready=false;old?.close();fail('Đã ngắt cầu nối.');}
function makeLink(){close();const p=P.create({onState:s=>{if(link!==p)return;if(s==='open'){status('Đã kết nối. Hãy bật giọng trong Edge.');p.send(cfg);}else fail('Cầu nối: '+s);},onMessage:m=>{if(link!==p)return;if(m.type==='bila-ready'){if(!cfg.consent){status('Cần đồng ý sử dụng giọng online ở trang chính.');return;}ready=true;status('Edge đang sẵn sàng: '+m.voice);parent(m);}else if(m.type==='bila-voice-disabled'||m.type==='bila-voice-error'){ready=false;status(m.message||'Edge đã tắt giọng.');parent(m);}else if(m.type==='bila-config-state'){ready=false;cfg.profile=m.profile==='namminh'?'namminh':'hoaimy';parent({...m,consent:cfg.consent});}}});link=p;return p;}
function run(fn){return async()=>{if(busy)return;busy=true;try{await fn();}catch(e){fail(e.message);}finally{busy=false;}};}
$('make').onclick=run(async()=>{const p=makeLink();$('offer').value=await p.offer();status('Mã Chrome đã sẵn sàng. Dán vào Edge.');});
$('connect').onclick=run(async()=>{if(!link)throw Error('Tạo mã Chrome trước');await link.accept($('answer').value);status('Đang kết nối WebRTC…');});
$('close').onclick=close;
for(const [b,i] of [['copyUrl','receiverUrl'],['copyOffer','offer']])$(b).onclick=run(async()=>{await navigator.clipboard.writeText($(i).value);status('Đã sao chép.');});
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==window.opener)return;const m=P.message(JSON.stringify(e.data));if(!m)return;if(m.type==='bila-config'){cfg=m;ready=false;link?.send(m);parent({type:'bila-voice-disabled'});}else if(m.type==='bila-stop'){link?.send(m);}else if(m.type==='bila-speak'&&ready&&cfg.consent&&!link?.send(m))fail('Không gửi được văn bản sang Edge.');});
window.addEventListener('pagehide',close);
})();