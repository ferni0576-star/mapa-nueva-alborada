// Guarda la página en el teléfono para que funcione sin señal
const V="na-app-v7",SAT="na-sat-v1",FOT="na-fotos-v1",TIL="na-tiles-v1",MAXT=8000;
const SHELL=["./","index.html","vendor/leaflet.js","vendor/leaflet.css","kml.js","base.geojson","items.json","satpk/index.json","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>![V,SAT,FOT,TIL].includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const timeout=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error("lento")),ms))]);
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 if(u.origin===location.origin){
  if(u.pathname.includes("/satpk/")&&u.pathname.endsWith(".jpg")){e.respondWith(caches.open(SAT).then(async c=>{const m=await c.match(r,{ignoreSearch:true});if(m)return m;const n=await fetch(r);if(n.ok)c.put(r,n.clone());return n}));return}
  // primero la red (para tener la última versión), si no hay señal lo guardado
  e.respondWith(caches.open(V).then(async c=>{try{const n=await timeout(fetch(r),4000);if(n.ok)c.put(r,n.clone());return n}catch(err){const m=await c.match(r,{ignoreSearch:true})||(r.mode==="navigate"&&await c.match("index.html"));if(m)return m;throw err}}));return}
 if(u.hostname==="server.arcgisonline.com"&&u.pathname.includes("/World_Imagery/MapServer/tile/")){e.respondWith(caches.open(TIL).then(async c=>{const m=await c.match(r.url);if(m)return m;
   const n=await fetch(r);if(n.ok){await c.put(r.url,n.clone());if(Math.random()<.02)c.keys().then(k=>{if(k.length>MAXT)k.slice(0,k.length-MAXT).forEach(q=>c.delete(q))})}return n}));return}
 if(u.pathname.includes("/storage/v1/object/public/na-fotos/")){e.respondWith(caches.open(FOT).then(async c=>{const m=await c.match(r);if(m)return m;const n=await fetch(r);if(n.ok||n.type==="opaque")c.put(r,n.clone());return n}))}
});
