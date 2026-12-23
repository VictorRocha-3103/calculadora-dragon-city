/* Service worker: deixa o site instalável e rápido, guardando os arquivos no aparelho.
   Arquivos do site: busca a versão nova na internet e usa a guardada se estiver sem conexão.
   Imagens dos dragões: usa a guardada (não mudam), e baixa só na primeira vez. */
const VERSAO='db-v1';
const BASE=["./", "index.html", "estilo.css", "app.js", "motor.js", "dragoes.js", "rotas.js", "populares.js", "confirmados.js", "logo.svg", "manifest.webmanifest", "icone-192.png", "el/alegria.webp", "el/alma.webp", "el/beleza.webp", "el/caos.webp", "el/chama.webp", "el/eletrico.webp", "el/fisico.webp", "el/gelo.webp", "el/guerra.webp", "el/lenda.webp", "el/luz.webp", "el/magia.webp", "el/mar.webp", "el/metal.webp", "el/natureza.webp", "el/primal.webp", "el/puro.webp", "el/sombrio.webp", "el/sonho.webp", "el/tempo.webp", "el/terra.webp", "el/vento.webp"];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(VERSAO).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSAO&&k!=='db-img').map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const r=e.request, u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin) return;
  if(/\/(folhas|hd|extras|el)\/|\.(webp|png|jpg)$/.test(u.pathname)){
    e.respondWith(caches.open('db-img').then(c=>c.match(r).then(h=>h||fetch(r).then(res=>{ if(res.ok) c.put(r,res.clone()); return res; }))));
    return;
  }
  e.respondWith(fetch(r).then(res=>{ if(res.ok){ const cp=res.clone(); caches.open(VERSAO).then(c=>c.put(r,cp)); } return res; })
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match('index.html'))));
});
