// Opens from cache (works offline), refreshes in the background: a new version shows on the next open.
const C='fx5-v1';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','assets/icon-180.png','assets/icon-192.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith((async()=>{
    const c=await caches.open(C),hit=await c.match(e.request);
    const net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')e.waitUntil(c.put(e.request,r.clone()));return r});
    if(!hit)return net;
    e.waitUntil(net.catch(()=>{}));
    return hit;
  })());
});
