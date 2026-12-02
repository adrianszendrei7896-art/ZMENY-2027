const C="zmeny-v34";
const FILES=["./","./index.html","./vyplata.html","./videa.html","./chat.html","./install.html","./manifest.json","./icon-192_1.png","./icon-512_1.png","./icon-maskable_1.png","./apple-touch-icon.png",
"./video-bale-sk.jpg","./video-bale-en.jpg","./video-cesta-sk.jpg","./video-cesta-en.jpg","./video-obsluha-sk.jpg","./video-obsluha-en.jpg"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("zmeny-")&&x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(u.origin!==location.origin||/\.mp4$/i.test(u.pathname)||r.headers.has("range"))return; // videá a cudzie stránky idú priamo cez sieť
  // sieť s limitom 3 s – pri slabom signáli v hale sa hneď ukáže uložená verzia
  const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res});
  const cached=()=>caches.match(r,{ignoreSearch:true}).then(x=>x||(r.mode==="navigate"?caches.match("./index.html"):undefined));
  e.respondWith(new Promise(res=>{let done=false;
    const t=setTimeout(()=>cached().then(x=>{if(x&&!done){done=true;res(x)}}),3000);
    net.then(x=>{if(!done){done=true;clearTimeout(t);res(x)}}).catch(()=>cached().then(x=>{if(!done){done=true;clearTimeout(t);res(x||Response.error())}}));
  }));
});
