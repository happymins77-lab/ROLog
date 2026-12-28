const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const dir=fs.mkdtempSync(require('node:os').tmpdir()+'/rolog-')
const src=fs.readFileSync('loot-feed.js','utf8'),Delta=require('./delta.js')
const entry=require('./updates/loot/current.json').find(x=>x.id===1002681)
let data,fail=false,requests=[]
const cache={match:async()=>data?.clone(),put:async(k,res)=>{data=res}}
function client(){
 const ctx=vm.createContext({Delta,URL,AbortSignal,Response,location:new URL('https://test.invalid/ROLog/'),navigator:{onLine:true},window:{isSecureContext:true},document:{querySelectorAll:()=>[]},page:7,msg(){},caches:{open:async()=>cache},
 fetch:async url=>{
  const name=url.split('/').pop()
  requests.push(name)
  const doc=JSON.parse(fs.readFileSync(dir+'/updates/loot/'+name))
  if(fail&&doc.items)doc.items[0].name='잘못된 이름'
  return Response.json(doc)
 }})
 return vm.runInContext(src+'\nLootFeed',ctx)
}
async function test(){
 fs.mkdirSync(dir+'/updates/loot',{recursive:true})
 for(const f of ['delta.js','loot-feed.js','loot-publish.cjs'])fs.copyFileSync(f,dir+'/'+f)
 const rows=require('./loot-feed.js').rows
 const put=(f,json)=>fs.writeFileSync(dir+'/'+f,JSON.stringify(json))
 put('updates/loot/current.json',rows)
 put('updates/loot/latest.json',{chain:[{date:'20261228',hash:await Delta.digest(rows)}]})
 const publish=date=>execFileSync(process.execPath,['loot-publish.cjs','changes.json',date],{cwd:dir,stdio:'pipe'})
 const initial=client();await initial.boot();await initial.check()
 assert.deepEqual(requests,['latest.json'])
 assert.throws(()=>initial.merge(rows,[{...entry,id:11}]))
 assert.throws(()=>initial.merge(rows,[{...entry,drops:[],uses:[]}]))
 const changed={...entry,date:'20261229',drops:entry.drops.map(d=>({...d,status:'test'}))}
 put('changes.json',[changed]);publish(changed.date)
 fail=true;await initial.check();assert(!data)
 fail=false;await initial.check();assert(data)
 const next=client();await next.boot()
 assert.equal(next.rows.find(x=>x.id===entry.id).date,changed.date)
 requests=[];await next.check();assert.deepEqual(requests,['latest.json'])
 console.log('PASS loot publish, duplicate guard, malformed delta, cached startup, no-change check')
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>fs.rmSync(dir,{recursive:true,force:true}))
