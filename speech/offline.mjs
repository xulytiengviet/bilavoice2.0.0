const button=document.getElementById('offline'),banner=document.getElementById('network');
function notice(text,error=false) {
  banner.hidden=false;
  banner.textContent=text;
  banner.classList.toggle('error',error);
}

// On the first visit, wait for clients.claim() so the very first model request is cached.
async function control(reg) {
  if(navigator.serviceWorker.controller) return;
  await new Promise((resolve,reject)=>{
    const installing=reg.installing||reg.waiting;
    const finish=ok=>{
      clearTimeout(timeout);
      navigator.serviceWorker.removeEventListener('controllerchange',check);
      installing?.removeEventListener('statechange',check);
      if(ok) resolve(); else reject(Error('Chưa lấy được quyền lưu giọng.'));
    };
    const check=()=>{
      if(navigator.serviceWorker.controller) finish(true);
      else if(installing?.state==='redundant') finish(false);
    };
    const timeout=setTimeout(()=>finish(false),30000);
    navigator.serviceWorker.addEventListener('controllerchange',check);
    installing?.addEventListener('statechange',check);
    check();
  });
}

export async function voiceStorage() {
  const reg=await navigator.serviceWorker.register(new URL('../sw.js',import.meta.url));
  await control(reg);
}

export async function offline() {
  if(!('serviceWorker' in navigator)) return notice('Chế độ ngoại tuyến cần HTTPS hoặc localhost.',true);
  try {
    await voiceStorage();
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
          if(d.error) notice('Chưa tải xong. Kiểm tra dung lượng, kết nối và thử lại. '+d.error,true);
          else if(action==='download') notice('Đã lưu cả giọng đọc và chép lời cho hồ sơ Chrome này.');
          if(d.total) button.title='Tổng dung lượng '+mb(d.total)+' MiB';
        } else notice('Đang lưu để dùng ngoại tuyến · '+mb(d.done)+' / '+mb(d.total)+' MiB');
      };
      navigator.serviceWorker.controller.postMessage(action,[channel.port2]);
    }
    button.onclick=()=>send('download');
    navigator.serviceWorker.addEventListener('message',({data})=>{
      if(data?.type==='voice-storage-error') notice('Bộ nhớ trình duyệt không đủ. Giọng đọc chỉ dùng được trong phiên này.',true);
    });
    send('status');
  } catch {
    // Cache restrictions should not break live inference.
    notice('Chưa bật được lưu ngoại tuyến. Trình duyệt sẽ thử đọc trực tuyến.',true);
  }
}
