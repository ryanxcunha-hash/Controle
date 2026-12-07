const CACHE='minhas-contas-v1';
const ARQUIVOS=['./','./index.html'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQUIVOS)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())
  );
});

// Abre na hora com a versão guardada e atualiza em segundo plano quando há internet.
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(
    caches.open(CACHE).then(async c=>{
      const guardado=await c.match(r,{ignoreSearch:true});
      const rede=fetch(r).then(res=>{
        if(res&&res.ok)c.put(r,res.clone());
        return res;
      }).catch(()=>null);
      if(guardado){e.waitUntil(rede);return guardado}
      return (await rede)||(r.mode==='navigate'?c.match('./index.html'):Response.error());
    })
  );
});
