// Run node assets.cjs after changing any shipped app file.
const assets={"index.html":"a34e087b47843342e22c096b576a54472847c13183dff2b731e147e16fc4955a","app-180.png":"967ca4a18d1d0c7a6c476e99e25f4bb6b7d41564af77bba7c55daeecae88baef","app-192.png":"d0720814bdea74c9be444d5f5cbdfbea65f23bcdcfdbd7fd32ddb59f09ae677d","app-512.png":"0be7b0f17d489375b8e5944d96147dab1745f9fedd403d77838b7b0cb407f845","logo.webp":"0eecd4744ab9da32d81d19146c21b1541dc8825565257cb1f6fbdbf2e83c06da","crown.webp":"9a7dac360125d6d6f2e8917fb86dc6de55308a959fdbaa75b1f106cb6ba89eb5","day.webp":"d9c07422c7feac76df90b7c44a2a44fd4eb383432544e141ba231742768b82e4","night.webp":"617f54fd817c414785dfbdb8adc52d0ad31e7cd673f56c647f882fd42f2340c3","detective.webp":"d33976898ac1c3d51395375cbcf39e5ed8dcbf4eabf754685fbe16a69f8287a3","delta.js":"e558eb41edc2e70d81efbbf22d7182f44b4cdc63d7273fe58d8d0d192449a995","loot-feed.js":"665f5fa24c323ae4912c5622230af45808b3c3c077b6e3c2a9a93c37cd64bf88","feed.js":"fde8ff7afb438b73a2e56a42ac4de58acb5099b8c5f7a41d8a99d43aa62c5753","seed.js":"17d3cffb6538e99e9ae663e4df2203f69aa659f58b62e1a097e6de6dfd182fcd","manifest.webmanifest":"b99ad44da2aa8bc9d74d7f3b30fbf97ba15d97c7bde7bc9394982a6f990f6f7b","ui.css":"3a76d2412eea8850c0a6b0c504cce73845309eda18b2001a0b0a04519c5172cf","data.js":"e189bcba40044b4b864df1b9ed97947e42203746a69196b80279e3bd62da4c09","database.js":"0d62e196361478839d79ef50a00db067743a64b3c0e26af6b422a6b118490290","ep171.js":"05690478ddc9c36bb09099190b2e344d5a1052b3c3ff62c7c8f9476b921e2841","library.js":"639131ed5566110ae6001151243ea9b4d35f918fb702f8077ec4f64ad0a192fc","install.js":"ffb44b2cdc60c659da865776a635d3238aa353508849f2f2abaa5d6ce7b5e262","loot.js":"5505086d528c545003c92061ac7b0249d055157d6448343082a854ec374bc3db","app.js":"c81f4f8d9db0bc78efe2fb83afb78369e5750f09b987659bd8ab5b256b0d56f8","research.js":"5d42f3072f7fc28f2c1ac26d396209437bda3a85f418b1541657cf46a52851e6","points.js":"bb66fe95613e1528e225668bd62d5b6e23a4f2734ef6f098351e53e03d3c7bf9","scan.js":"964031441b12324f69210236768c6d11718dd57cfb87e5f6ad5b76b16affb385","cloud-config.js":"4e12c877178e14c9eff851026c4f8b79472ac48526a9e1b238c92c26f9de77d9","cloud.js":"7233f3d0d552552ca554f98438832fd46a3d405efb1b6ea2ea4722de3dfc43b3"}
const revision='6249ad533e991a9ad292246b30da27d55a37d07cff3f8d87c62b37f9e0fdf763'
const prefix='rolog:'+self.registration.scope+':'
const version=prefix+revision
const ocrCache='rolog-ocr-1:'+self.registration.scope
const optional=['ocr/bundle.js','ocr/tesseract.min.js']
const url=f=>new URL(f,self.registration.scope).href
async function matchesFile(response,expected){
 if(!response?.ok)return false
 const bytes=await response.clone().arrayBuffer()
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')===expected
}
async function install(){
 const dest=await caches.open(version)
 const prior=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==version).reverse()
 for(const [path,hash] of Object.entries(assets)){
  const key=url(path)
  if(await matchesFile(await dest.match(key),hash))continue
  let found
  for(const old of prior){
   const hit=await (await caches.open(old)).match(key)
   if(await matchesFile(hit,hash)){found=hit;break}
  }
  if(!found){
   found=await fetch(key,{cache:'no-cache'})
   if(!await matchesFile(found,hash))throw Error('Asset mismatch: '+path)
  }
  await dest.put(key,found)
 }
}
self.addEventListener('install',e=>e.waitUntil(install()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('message',e=>{if(e.data==='apply')e.waitUntil(self.skipWaiting())})
async function serve(r){
 const path=new URL(r.url).pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html'
 if(optional.includes(path)){
  const cache=await caches.open(ocrCache),key=url(path)
  const saved=await cache.match(key)
  if(saved)return saved
  const res=await fetch(r)
  if(res.ok&&!res.redirected&&/javascript/.test(res.headers.get('content-type')||'')){
   try{await cache.put(key,res.clone())}catch{}
  }
  return res
 }
 if(Object.hasOwn(assets,path)){
  const hit=await (await caches.open(version)).match(url(path))
  if(hit)return hit
 }
 return fetch(r)
}
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(serve(e.request))
})
