const button=document.getElementById('offline'),banner=document.getElementById('network');
function notice(text,error=false) {
  banner.hidden=false;
  banner.textContent=text;
  banner.classList.toggle('error',error);
}
export async function offline() {
  if(!('serviceWorker' in navigator)) return notice('Chế độ ngoại tuyến cần HTTPS hoặc localhost.',true);
  const reg=await navigator.serviceWorker.register('./sw.js');
  if(!reg.active && reg.installing) {
    reg.installing.addEventListener('statechange',e=>{
      if(e.target.state==='redundant') notice('Chưa lưu được trang. Hãy tải lại và kiểm tra dung lượng.',true);
    });
  }
  await navigator.serviceWorker.ready;
  const label=button.querySelector('span');
  const mb=n=>Math.ceil(n/1048576);
  function send(action) {
    button.disabled=true;
    const channel=new MessageChannel();
    channel.port1.onmessage=({data:d})=>{
      if(d.error||d.complete) {
        channel.port1.close();
        button.disabled=!!d.ready;
        label.textContent=d.ready?'Đã lưu ngoại tuyến':'Tải bản ngoại tuyến';
        if(d.error) notice('Chưa tải xong. Hãy kiểm tra dung lượng, kết nối và thử lại. '+d.error,true);
        else if(action==='download') notice('Đã kiểm tra gói ngoại tuyến. Mở lại địa chỉ này trong cùng hồ sơ Chrome.');
        if(d.total) button.title='Tổng dung lượng '+mb(d.total)+' MiB';
      } else notice('Đang lưu để dùng ngoại tuyến · '+mb(d.done)+' / '+mb(d.total)+' MiB');
    };
    reg.active.postMessage(action,[channel.port2]);
  }
  button.onclick=()=>send('download');
  send('status');
}
