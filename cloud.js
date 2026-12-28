// Keep the last acknowledged version locally. A disconnected device can
// distinguish a local edit from a remote edit without trusting device clocks.
const ROCloud = (() => {
 const cfg=window.ROLOG_FIREBASE
 const enabled=cfg && ['apiKey','authDomain','projectId','appId'].every(k=>cfg[k])
 const cdn='https://www.gstatic.com/firebasejs/13.5.1/firebase-'
 let auth,api,db,user,ref,unsubscribe,remote,base,timeout,busy=false,session=0
 let status=enabled?'연결 준비 중':'기기 저장 모드 · 서버 설정 전'
 const prefix=()=>key+':cloud:'+cfg.projectId
 const encode=x=>JSON.stringify({...x,removed:undefined})
 const local=()=>encode(S)
 function show(message){status=message;paint()}
 function paint(){
  const box=document.getElementById('cloudPanel')
  if(!box)return
  box.replaceChildren()
  const add=(tag,t)=>{const el=document.createElement(tag);el.textContent=t;box.append(el);return el}
  add('h3','☁ 기기 간 동기화')
  const line=add('p',(user?(user.email||user.uid)+' · ':'')+status)
  line.setAttribute('role','status')
  if(!enabled)return
  function button(text,fn){
   const b=add('button',text)
   b.disabled=busy
   b.onclick=()=>Promise.resolve().then(fn).catch(fail)
  }
  if(!auth){button('다시 연결',start);return}
  if(!user){
   button('Google 로그인',()=>api.signInWithPopup(auth,new api.GoogleAuthProvider()))
   return
  }
  if(remote && (!base || remote.revision!==base.revision)){
   const summary=x=>x.chars.map(c=>c.name+' Lv.'+c.lv).join(', ')
   add('p','기기 · '+summary(S))
   if(remote.revision){
    add('p','클라우드 · '+summary(readRecord(remote.payload))+' (v'+remote.revision+')')
    button('클라우드 기록 사용',()=>choose(false))
   }
   button('이 기기 기록 사용',()=>choose(true))
   add('p','선택한 쪽의 전체 기록으로 동기화합니다. 교체 전 기록 1개는 이 브라우저에 보관합니다.')
  }
  if(localStorage.getItem(prefix()+':copy:'+user.uid))button('교체 전 JSON 저장',()=>{
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([localStorage.getItem(prefix()+':copy:'+user.uid)],{type:'application/json'}))
   a.download='ROLog-before-sync.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  })
  button('다시 확인',()=>connect(auth.currentUser))
  button('로그아웃',async()=>{
   localStorage.removeItem(prefix())
   base=null;clearTimeout(timeout)
   await api.signOut(auth)
  })
 }
 function fail(e){
  console.warn('ROLog sync',e.code||e.name)
  show(e.code==='permission-denied'?'접근 거부 · 계정과 Firestore 규칙 확인':'연결 또는 기록 확인 필요 · 기기 기록 유지')
 }
 function remember(snapshot){
  localStorage.setItem(prefix(),JSON.stringify({uid:user.uid,...snapshot}))
  base=snapshot
 }
 function preserve(raw){
  localStorage.setItem(prefix()+':copy:'+user.uid,raw)
 }
 function apply(snapshot){
  const next=readRecord(snapshot.payload)
  preserve(local())
  localStorage.setItem(key,JSON.stringify(next))
  S=next
  remember(snapshot)
  go(page)
  show('동기화 완료 · v'+snapshot.revision)
 }
 function choose(upload){
  if(!remote||busy)return
  if(!confirm(user.email+' 계정과 이 기기를 연결하고 '+(upload?'이 기기':'클라우드')+' 기록을 양쪽에 적용할까요?'))return
  if(!upload)return apply(remote)
  if(remote.revision)preserve(remote.payload)
  return push(remote.revision)
 }
 function changed(){
  if(!user||!base)return
  clearTimeout(timeout)
  show('기기에 저장됨 · 동기화 대기')
  timeout=setTimeout(reconcile,650)
 }
 function reconcile(){
  try{
   if(!user||busy||!remote)return
   if(navigator.onLine===false)return show('오프라인 · 기기에 저장')
   if(!base)return show('처음 연결할 기록을 선택하세요')
   const value=local()
   if(value===remote.payload){
    if(base.revision!==remote.revision)remember(remote)
    return show('동기화 완료 · v'+remote.revision)
   }
   if(remote.revision===base.revision){
    if(value!==base.payload)return push(base.revision).catch(fail)
    return
   }
   if(!remote.revision||remote.revision<base.revision||value!==base.payload)
    return show('양쪽 기록이 달라 자동 동기화를 멈췄어요')
   if(dlg.open||document.querySelector('input:focus,textarea:focus,select:focus')){
    clearTimeout(timeout);timeout=setTimeout(reconcile,1500)
    return show('편집 완료 후 새 기록 반영')
   }
   apply(remote)
  }catch(e){fail(e)}
 }
 async function push(expected){
  const payload=local(),token=session,target=ref
  if(new Blob([payload]).size>800000)return show('동기화 용량 초과 · JSON 백업 필요')
  readRecord(payload)
  const next={revision:expected+1,payload,schema:1}
  busy=true;show('저장 중')
  try{
   await api.runTransaction(db,async tx=>{
    const doc=await tx.get(target)
    if(token!==session || (doc.exists()?doc.data().revision:0)!==expected)throw Error('version')
    tx.set(target,next)
   })
   if(session!==token)return
   remember(next)
   if(!remote||remote.revision<=next.revision)remote=next
  }catch(e){
   if(session===token){
    busy=false
    if(e.message==='version')connect(auth.currentUser)
    else fail(e)
   }
   return
  }
  busy=false;reconcile()
 }
 function connect(account){
  const token=++session
  unsubscribe?.();clearTimeout(timeout)
  user=account;remote=base=null;busy=false
  if(!user){localStorage.removeItem(prefix());return show('로그인 후 연결할 기록을 선택하세요')}
  try{
   const saved=JSON.parse(localStorage.getItem(prefix()))
   if(saved?.uid===user.uid)base=saved
   ref=api.doc(db,'rologProfiles',user.uid)
   show('서버 기록 확인 중')
   unsubscribe=api.onSnapshot(ref,{includeMetadataChanges:true},doc=>{
    if(token!==session||doc.metadata.hasPendingWrites||doc.metadata.fromCache)return
    try{
     remote=null
     const data=doc.exists()?doc.data():null
     if(data){
      if(data.schema!==1||!Number.isSafeInteger(data.revision)||data.revision<1)throw Error()
      readRecord(data.payload)
     }
     remote=data||{revision:0}
     reconcile()
    }catch(e){fail(e)}
   },e=>{if(token===session){remote=null;fail(e)}})
  }catch(e){fail(e)}
 }
 async function start(){
  if(!enabled||auth)return
  try{
   const [app,login,store]=await Promise.all(['app','auth','firestore'].map(n=>import(cdn+n+'.js')))
   const instance=app.initializeApp(cfg,'rolog')
   api={...login,...store}
   db=store.getFirestore(instance)
   auth=login.getAuth(instance)
   login.onAuthStateChanged(auth,connect,fail)
  }catch(e){fail(e)}
 }
 addEventListener('offline',()=>{if(user)show('오프라인 · 기기에 저장')})
 addEventListener('online',()=>{if(!auth)start();else if(user&&!busy)connect(auth.currentUser)})
 return {start,paint,changed}
})()
