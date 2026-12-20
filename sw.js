const NAME="eduhub-shell-v2";
const files=["./","./index.html","./manifest.json","./eduhub.svg","./informacje.html",
"./assets/styles/tokens.css","./assets/styles/layout.css?v=3","./src/core/config.js",
"./src/core/store.js","./src/core/utils.js","./src/brands/medical/data.js"];
const allowed=new Set(files.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener("install",e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(files))));
self.addEventListener("activate",e=>e.waitUntil(caches.delete("eduhub-shell-v1").then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const url=new URL(e.request.url);
  url.hash="";
  if(!allowed.has(url.href))return;
  e.respondWith((async()=>{
    const cache=await caches.open(NAME);
    try {
      const response=await fetch(e.request);
      if(response.ok && response.type==="basic"){
        await cache.put(e.request,response.clone()).catch(()=>{});
      }
      if(response.status<500)return response;
    } catch {}
    return (await cache.match(e.request)) || Response.error();
  })());
});