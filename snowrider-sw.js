// Snowrider: Offline-Speicher. Fasst nur Speicher an, die mit «snowrider-» beginnen, und nur Dateien im eigenen Ordner.
const V='snowrider-v2',FILES=['./','./index.html','./snowrider.webmanifest','./snowrider-192.png','./snowrider-512.png','./snowrider-touch.png'];
const HOME=new URL('./',self.location).href;
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('snowrider-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=r.url.split(/[?#]/)[0];
  if(r.method!=='GET')return;
  const page=u===HOME||u===HOME+'index.html',own=page||FILES.some(f=>new URL(f,HOME).href===u);if(!own)return;
  const key=page?HOME+'index.html':u;
  // Seite: zuerst das Netz, damit neue Versionen sofort da sind, sonst aus dem Speicher
  e.respondWith((async()=>{const c=await caches.open(V);
    if(!page){const hit=await c.match(key);if(hit)return hit}
    try{const ac=new AbortController,t=setTimeout(()=>ac.abort(),6000),x=await fetch(u,{cache:'no-cache',signal:ac.signal});clearTimeout(t);if(x.ok)await c.put(key,x.clone());return x}
    catch(err){const hit=await c.match(key);if(hit)return hit;throw err}})())});
