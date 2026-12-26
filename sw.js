// Opens from cache (works offline), refreshes in the background: a new version shows on the next open.
// Raise the number on every release: open apps then reload to the new version by themselves.
const C='fx5-v4';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','assets/icon-180.png','assets/icon-192.png'].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const old=(await caches.keys()).filter(k=>k.startsWith('fx5-')&&k!==C);
  await Promise.all(old.map(k=>caches.delete(k)));
  await self.clients.claim();
  if(old.length)for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url).catch(()=>{});
})()));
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
