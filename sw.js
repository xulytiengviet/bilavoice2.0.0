// Scope to this GitHub Pages project. Share verified blobs across versions by digest.
const base=self.registration.scope, prefix='bilavoice:'+base+':';
const version=prefix+'__BUILD__', bucket=prefix+'files';
const url=path=>new URL(path,base).href;
const key=spec=>url('_bv/'+spec.sha256);
let manifest;
async function files() {
  if(!manifest) {
    const response=await (await caches.open(version)).match(url('files.json'));
    manifest=await response.json();
  }
  return manifest;
}
async function download(path,spec) {
  const res=await fetch(url(path),{cache:'no-cache'});
  if(!res.ok) throw Error(path+' · HTTP '+res.status);
  const body=await res.arrayBuffer();
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',body));
  const hex=Array.from(hash,x=>x.toString(16).padStart(2,'0')).join('');
  if(hex!==spec.sha256||body.byteLength!==spec.size) throw Error('Sai SHA-256 · '+path);
  return ()=>new Response(body,{headers:{
    'Content-Type':res.headers.get('Content-Type')||'application/octet-stream',
    'Content-Length':String(body.byteLength)
  }});
}
// Voice startup, the offline button and other tabs can request the same graph.
const pending=new Map();
function voiceFile(path) {
  return path.startsWith('models/tts/')||path==='runtime/vi.mjs'||
    path==='runtime/ort.wasm.min.mjs'||/^runtime\/ort-wasm-simd-threaded\.(wasm|mjs)$/.test(path);
}
async function ensure(cache,path,spec) {
  const k=key(spec);
  if(!pending.has(k)) {
    const job=(async()=>{
      if(await cache.match(k)) return;
      const makeResponse=await download(path,spec);
      try {await cache.put(k,makeResponse());}
      catch(error) {
        if(error.name!=='QuotaExceededError') throw error;
        for(const client of await self.clients.matchAll()) client.postMessage({type:'voice-storage-error'});
        return makeResponse;
      }
    })();
    pending.set(k,job.finally(()=>pending.delete(k)));
  }
  return pending.get(k);
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const meta=await caches.open(version), cache=await caches.open(bucket);
  const response=await fetch(url('files.json'),{cache:'no-store'});
  if(!response.ok) throw Error('Thiếu danh sách tệp.');
  await meta.put(url('files.json'),response);
  const entries=Object.entries(await files());
  await Promise.all(entries.filter(([p])=>!(/^(models|runtime|app)\//.test(p))).map(async([path,spec])=>{
    if(!await cache.match(key(spec))) await cache.put(key(spec),(await download(path,spec))());
  }));
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const keep=new Set(Object.values(await files()).map(key));
  const cache=await caches.open(bucket);
  for(const req of await cache.keys()) if(!keep.has(req.url)) await cache.delete(req);
  for(const name of await caches.keys()) {
    if(name.startsWith(prefix)&&name!==bucket&&name!==version) await caches.delete(name);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(base)) return;
  let path=req.url.slice(base.length).split('?')[0];
  if(path.startsWith('api/')) return;
  if(!path||path.endsWith('/')) path+='index.html';
  event.respondWith((async()=>{
    if(path==='files.json') return (await caches.open(version)).match(url(path));
    const list=await files();
    if(!Object.hasOwn(list,path)) return fetch(req);
    const spec=list[path];
    const cache=await caches.open(bucket);
    const hit=await cache.match(key(spec));
    if(hit) return hit;
    if(voiceFile(path)) {
      const memory=await ensure(cache,path,spec);
      if(memory) return memory();
      const stored=await cache.match(key(spec));
      if(stored) return stored;
    }
    return (await download(path,spec))();
  })());
});
self.addEventListener('message',event=>{
  const port=event.ports[0];
  if(!port||!['download','status'].includes(event.data)) return;
  event.waitUntil((async()=>{
    const cache=await caches.open(bucket);
    const entries=Object.entries(await files()).filter(([path])=>!path.startsWith('app/'));
    const total=entries.reduce((sum,[,entry])=>sum+entry.size,0);
    let done=0;
    for(const [path,entry] of entries) {
      const k=key(entry);
      if(!await cache.match(k)) {
        if(event.data==='status') continue;
        if(await ensure(cache,path,entry)) throw Error('Không đủ bộ nhớ để lưu ngoại tuyến.');
      }
      done+=entry.size;
      if(event.data==='download') port.postMessage({done,total});
    }
    port.postMessage({complete:true,ready:done===total,total,done});
  })().catch(error=>port.postMessage({error:error.message})));
});
