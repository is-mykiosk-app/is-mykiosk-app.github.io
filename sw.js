const C='mykiosk-v1.000';
const FILES=['./','./index.html','./manifest.json','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Con internet sirve siempre la versión más nueva; sin internet o muy lento, la guardada.
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||/\/tasas\.json$/.test(u.pathname))return;
  e.respondWith((async()=>{
    const cache=await caches.open(C);
    const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res&&res.ok)cache.put(r,res.clone());return res});
    const hit=await cache.match(r,{ignoreSearch:true});
    if(!hit)return net.catch(()=>new Response('Sin conexión',{status:503}));
    const t=new Promise(ok=>setTimeout(()=>ok(null),2500));
    try{const res=await Promise.race([net,t]);return res||hit}catch(x){return hit}
  })());
});
