// PP Horas · abre a app mesmo sem rede. Com rede usa sempre a versão mais recente; se a rede falhar ou demorar, abre a última versão guardada neste aparelho.
// Só trata da página da app (index.html e teste.html). Não guarda horas, senhas nem nada da base de dados.
const C='pp-horas-1',MS=2500;
const mine=u=>u.origin===location.origin&&/(\/|\.html)$/.test(u.pathname),key=u=>u.origin+u.pathname;
// ir buscar à rede e guardar; se não houver espaço para guardar, a página abre na mesma
async function get(u,c){const r=await fetch(key(u)+u.search,{cache:'no-cache',credentials:'same-origin'});if(r.redirected)return Response.redirect(r.url,302);
 if(c&&r.ok&&r.type==='basic')try{await c.put(key(u),r.clone())}catch(x){}return r}
async function box(u){try{const c=await caches.open(C);return[c,await c.match(key(u))]}catch(x){return[null,null]}}
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{try{for(const k of await caches.keys())if(k!==C&&k.startsWith('pp-horas-'))await caches.delete(k);await self.clients.claim();
 for(const w of await self.clients.matchAll({type:'window'})){const u=new URL(w.url),b=await box(u);if(mine(u)&&!b[1])await get(u,b[0]).catch(()=>{})}}catch(x){}})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||e.request.mode!=='navigate'||!mine(u))return;
 const p=(async()=>{const[c,old]=await box(u),net=get(u,c);if(!old)return net;
  const r=await Promise.race([net.catch(()=>null),new Promise(z=>setTimeout(()=>z(null),MS))]);if(r&&r.status<400)return r;e.waitUntil(net.catch(()=>{}));return old})();
 e.respondWith(p.catch(()=>fetch(e.request)))});
