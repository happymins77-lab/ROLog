const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const Delta=require('./delta.js')
const file=p=>fs.readFileSync(p,'utf8')
const scope='https://example.org/ROLog/'
const net=[],buckets=new Map()
const caches={
 keys:async()=>[...buckets.keys()],
 delete:async name=>buckets.delete(name),
 open:async name=>{
  if(!buckets.has(name))buckets.set(name,new Map())
  const entries=buckets.get(name)
  return {match:async k=>entries.get(k)?.clone(),put:async(k,r)=>entries.set(k,r)}
 }
}
async function test(){
 const w=vm.createContext({URL,crypto,Response,caches,self:{registration:{scope},addEventListener(){}},
 fetch:async req=>{
  const path=(req.url||req).slice(scope.length)
  net.push(path)
  return new Response(path.startsWith('ocr/')?'// test':fs.readFileSync(path),{headers:{'Content-Type':'application/javascript'}})
 }})
 const run=code=>vm.runInContext(code,w)
 run(file('sw.js'))
 await run('install()')
 assert(!net.some(x=>x.startsWith('ocr/')))
 assert(!net.includes(''))
 console.log('PASS first install',net.length,'static files without OCR')
 net.length=0
 const prior=await caches.open(run('version'))
 await prior.put(scope+'app.js',new Response('old'))
 const next=vm.createContext({...w})
 await vm.runInContext(file('sw.js').replace(/^const revision=.*$/m,"const revision='test'")+'\ninstall()',next)
 assert.deepEqual(net,['app.js'])
 await run("serve({url:url('ocr/bundle.js')})")
 await run("serve({url:url('ocr/bundle.js')})")
 assert.deepEqual(net,['app.js','ocr/bundle.js'])
 console.log('PASS changed-file install, optional OCR reuse')
 net.length=0
 const meta=JSON.parse(file('updates/latest.json')),patches={}
 meta.chain=[meta.chain.find(x=>x.hash===vm.runInNewContext(file('seed.js')+';seedPatch.to'))];Object.assign(meta,meta.chain[0])
 const make=()=>{
  const ctx=vm.createContext({crypto,TextEncoder,Response,caches,URL,AbortSignal,
    location:new URL(scope),document:{querySelectorAll(){return []}},msg(){},page:4,
    navigator:{onLine:true},window:{isSecureContext:true},
    fetch:async url=>{const name=url.split('/').pop();net.push(name)
     return Response.json(name==='latest.json'?meta:patches[name])}})
  vm.runInContext(['data','database','delta','seed','feed'].map(x=>file(x+'.js')).join('\n;\n'),ctx)
  return code=>vm.runInContext(code,ctx)
 }
 let client=make();await client('ROFeed.boot()')
 let old=client('round14DB')
 assert.equal(await Delta.digest(old),meta.chain[0].hash)
 async function advance(){
  const db=structuredClone(old)
  db.Quest[0].메모='test '+meta.chain.length
  const hash=await Delta.digest(db),date=String(+meta.date+1)
  patches[hash+'.json']={date,from:meta.hash,to:hash,tables:Delta.diff(old,db)}
  Object.assign(meta,{date,hash});meta.chain.push({date,hash});old=db
  return hash+'.json'
 }
 await client('ROFeed.check()')
 assert.deepEqual(net,['latest.json'])
 net.length=0
 const p1=await advance(),p2=await advance()
 await client('ROFeed.check()')
 assert.deepEqual(net,['latest.json',p1,p2])
 client=make();await client('ROFeed.boot()')
 assert.equal(await Delta.digest(client('round14DB')),meta.hash)
 const last=meta.hash,broken=await advance()
 patches[broken].tables.Quest=[]
 await client('ROFeed.check()')
 assert.match(client('ROFeed.info()'),/실패/)
 client=make();await client('ROFeed.boot()')
 assert.equal(await Delta.digest(client('round14DB')),last)
 console.log('PASS unchanged, two missed updates, offline startup, corrupt update rollback')
}
test().catch(e=>{console.error(e);process.exitCode=1})
