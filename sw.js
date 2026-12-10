// Offline copy of the launchers. Network first, so changes still arrive within a minute;
// the saved copy is used only when GitHub or the internet can't be reached.
const CACHE="gmm27-v3";
const CORE=["index.html","tx.html","aa.html","sessions.csv","mode.txt","apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const req=e.request;if(req.method!=="GET")return;
  const url=new URL(req.url);if(url.origin!==location.origin)return;
  if(url.pathname.endsWith("/version.txt"))return; // always live, so self-update works
  let path=url.pathname;if(path.endsWith("/"))path+="index.html";else if(!/\.[a-z0-9]+$/i.test(path))path+=".html";
  const key=url.origin+path;
  e.respondWith(fetch(req.mode==="navigate"?req.url:req,{cache:"no-store"}).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(key,copy))}return res}).catch(()=>caches.open(CACHE).then(c=>c.match(key)).then(r=>r||Response.error())));
});
