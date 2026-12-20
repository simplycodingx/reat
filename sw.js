const prefix='reat-'+self.registration.scope+'-', version=prefix+'directory6'
const assets=['./','./index.html','./store.html','./logo.png','./manifest.json']
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(version)
  await c.addAll(assets.map(a=>new Request(a,{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url)
  if(e.request.method!=='GET'||!assets.some(a=>new URL(a,self.registration.scope).href===url.origin+url.pathname))return
  e.respondWith((async()=>{
    const cache=await caches.open(version)
    try{
      const r=await fetch(e.request)
      if(r.ok){await cache.put(url.pathname,r.clone());return r}
    }catch{}
    return await cache.match(url.pathname)||Response.error()
  })())
})
