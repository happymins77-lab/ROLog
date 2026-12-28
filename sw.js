const prefix='rolog:'+self.registration.scope+':', version=prefix+'2.0-preview2-db14'
const files=['./','index.html','manifest.webmanifest','ui.css','data.js','library.js','database.js','ep171.js','loot.js','app.js','cloud.js','cloud-config.js','install.js','research.js','points.js','scan.js','app-192.png','app-512.png','app-180.png','icon.png','day.png','night.png','logo.png','crown.png','mage.png','quest-library.webp','detective.png','explorer.png','ocr/bundle.js','ocr/tesseract.min.js']
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'}))))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('message',e=>{if(e.data==='apply')e.waitUntil(self.skipWaiting())})
self.addEventListener('fetch',e=>{
 const r=e.request
 if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{const c=await caches.open(version);return (await c.match(r,{ignoreSearch:true}))||fetch(r)})())
})
