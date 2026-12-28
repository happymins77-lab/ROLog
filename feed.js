// Only JSON records cross the update boundary. No remote scripts.
const ROFeed=(()=>{
 const source='https://raw.githubusercontent.com/happymins77-lab/ROLog/feature/rolog-2-preview/updates/'
 const scope=new URL('./',location.href).href
 const cacheKey=scope+'__verified_guide_v1'
 let current,working=false,staged=false,notice=''
 const storage=()=>caches.open('rolog-guides-v1:'+scope)
 function status(s){
  notice=s
  document.querySelectorAll('[data-guide]').forEach(x=>x.textContent=s)
 }
 function info(){return notice}
 function merge(db){
  const byId=new Map(Q.map(x=>[x[0],x]))
  for(const x of db.Quest){
   let q=byId.get(x.ID)
   if(!q){q=[x.ID];Q.push(q)}
   q[1]=String(x.EP);q[2]=x.유형;q[3]=x.퀘스트;q[4]??='항목'
   q[9]=x.인던||null;q[10]=x.메모;q[11]=x.원문
   if(!E.some(e=>e[0]===q[1]))E.push([q[1],q[1]])
  }
  for(const x of db.Dungeon){
   let d=D.find(y=>y[9]===x.ID)
   if(!d){d=[];D.push(d)}
   d[0]=x.던전명;d[1]=Number(x.최소레벨)||null
   d[4]=x.등록주기||'미확인';d[6]=x.입구NPC;d[7]=x.입구명령||''
   d[9]=x.ID;d[10]=x.선행조건;d[14]=x.기존출처;d[15]=x.보조출처
  }
  for(const x of db.Battle){
   const row=[x.ID,x.던전,x.대상,x.종족,x.속성,x.크기,x.공략,x.상태,x.출처,x.비고]
   const i=B.findIndex(y=>y[0]===x.ID)
   if(i<0)B.push(row);else B[i]=row
  }
  Object.assign(round14DB,db)
  Object.assign(roDB,JSON.parse(JSON.stringify(db)))
 }
 async function cached(){
  const r=await (await storage()).match(cacheKey)
  if(!r)return
  const x=await r.json()
  if(x.date>=seedPatch.date&&await Delta.digest(x.db)===x.hash)return x
 }
 async function boot(){
  current={date:seedPatch.date,hash:seedPatch.to,db:Delta.apply(round14DB,seedPatch.tables)}
  try{current=await cached()||current}catch{}
  merge(current.db)
  status('공략 DB '+current.date)
 }
 async function read(name){
  const r=await fetch(source+name,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)})
  if(!r.ok)throw Error('Feed unavailable')
  return r.json()
 }
 async function check(){
  if(working||staged||!navigator.onLine||!window.isSecureContext)return
  working=true
  try{
   const run=async()=>{
    const head=await read('latest.json')
    let next=await cached()||current
    if(head.hash!==next.hash){
     const index=head.chain.findIndex(x=>x.hash===next.hash)
     if(index<0||head.date<next.date)throw Error('Version mismatch')
     for(const entry of head.chain.slice(index+1)){
      if(!/^[a-f0-9]{64}$/.test(entry.hash)||!/^20\d{6}$/.test(entry.date))throw Error('Invalid manifest')
      const patch=await read(entry.hash+'.json')
      if(patch.from!==next.hash||patch.to!==entry.hash||patch.date!==entry.date)throw Error('Broken chain')
      const db=Delta.apply(next.db,patch.tables)
      if(await Delta.digest(db)!==patch.to)throw Error('Invalid data')
      next={date:patch.date,hash:patch.to,db}
     }
     if(next.hash!==head.hash)throw Error('Missing patch')
     await (await storage()).put(cacheKey,new Response(JSON.stringify(next)))
    }
    if(next.hash!==current.hash){
     staged=true
     status('새 공략 '+next.date+' 준비 완료 · 다시 열면 적용')
     if(page===0&&!dlg.open&&!document.querySelector('input:focus,textarea:focus,select:focus')&&!document.hidden)location.reload()
     else msg('새 공략 준비 완료 · 앱을 다시 열면 적용')
    }else status('공략 DB '+current.date+' · 최신')
   }
   if(navigator.locks)await navigator.locks.request(cacheKey,run);else await run()
  }catch{status('공략 DB '+current.date+' · 갱신 확인 실패, 기존 자료 사용')}
  finally{working=false}
 }
 function watch(){
  check()
  addEventListener('online',check)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()})
  setInterval(()=>{if(!document.hidden)check()},3600000)
 }
 return {boot,check,watch,info,get date(){return current.date}}
})()
