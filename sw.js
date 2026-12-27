const V='497cc7e802',L=['./','oyun.js?v=497cc7e802','sunucu.js?v=497cc7e802','supabase.js?v=497cc7e802','mahalleler.json','uc1.json?v=11e96ab378','uc2.json?v=11e96ab378','baloo-latin.woff2','baloo-latin-ext.woff2','ikon-192.png','manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(L)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(e.request.mode==='navigate'){if(!/\/(index\.html)?$/.test(u.pathname))return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(k=>k.put('./',c)))}return r}).catch(()=>caches.match('./')));return}
 if(u.pathname.endsWith('ayar.js')){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();e.waitUntil(caches.open(V).then(k=>k.put(e.request,c)));return r}).catch(()=>caches.match(e.request)));return}
 if(u.pathname.includes('/konak/')){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(k=>k.put(e.request,c)))}return r})));return}
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
