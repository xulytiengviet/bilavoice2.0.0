// Example: copy to YOUR site root and edit file list.
const NAME='my-bilavoice-app-v1',FILES=['./','./index.html','./bilavoice.js','./app.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('my-bilavoice-app-')&&k!==NAME).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&FILES.some(f=>new URL(f,self.registration.scope).href===e.request.url))e.respondWith(caches.open(NAME).then(async c=>await c.match(e.request)||fetch(e.request)));});