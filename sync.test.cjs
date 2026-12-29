// node sync.test.cjs — actual ROLog scripts, fake DOM & Firebase transport.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const files=['data','database','delta','seed','loot-feed','feed','ep171','library','install','loot','cloud','app','research','points','scan']
const source=files.map(name=>fs.readFileSync(name+'.js','utf8')+(name==='feed'?'\n//BOOT_HERE':'')).join('\n;\n')
let record,nextTxError=null
async function device(enabled=true,opts={}){
 const events={},storage=opts.storage||new Map(),buttons={},panelLines=[]
 const element=()=>({elements:{note:{value:""},st:{value:""}},querySelector:s=>s==='select'?{}:null,querySelectorAll:()=>[],after(){},lastElementChild:{querySelector:()=>({})},style:{},dataset:{},addEventListener(){},insertAdjacentHTML(){},setAttribute(){},showModal(){},close(){},replaceChildren(){for(let k of Object.keys(buttons))delete buttons[k];panelLines.length=0},append(b){panelLines.push(b.textContent);buttons[b.textContent]=b}})
 const nodes={},document={addEventListener(){},body:element(),getElementById:()=>nodes.cloud??=element(),createElement:element,
 querySelector:s=>s.includes(':focus')?null:nodes[s]??=element(),querySelectorAll:()=>[]}
 const snapshot=()=>({metadata:{},exists:()=>!!record,data:()=>record})
 let receive,callback,currentUser=opts.user===undefined?{uid:'a',email:'a@example.org'}:opts.user
 const api={initializeApp(){},getFirestore(){},getAuth:()=>({get currentUser(){return currentUser}}),
  GoogleAuthProvider:function(){this.setCustomParameters=()=>{}},
  signInWithPopup:async()=>{if(opts.popupError)throw opts.popupError},
  signOut:async()=>{currentUser=null;callback(null)},
  onAuthStateChanged(a,fn){callback=fn;fn(a.currentUser)},doc:(_,path,uid)=>uid,
  onSnapshot(ref,opts2,fn,errFn){receive=()=>fn(snapshot());receive();return ()=>{}},
  runTransaction:async(_,fn)=>{if(nextTxError){const e=nextTxError;nextTxError=null;throw e}return fn({get:async()=>snapshot(),set:(_,value)=>{record=value}})}}
 const localStorage={
  getItem:k=>storage.get(k)||null,
  setItem:(k,v)=>{if(opts.failBackup&&k.includes(':copy:'))throw Error('quota');storage.set(k,v)},
  removeItem:k=>storage.delete(k)
 }
 const context=vm.createContext({api,document,window:{ROLOG_FIREBASE:enabled?{apiKey:'test',projectId:'test',authDomain:'test',appId:'test'}:null},
 location:new URL('https://test.invalid/ROLog/'),navigator:{onLine:true},matchMedia:()=>({matches:false}),
 localStorage,URL,Blob,console,confirm:()=>true,setTimeout:fn=>events.tick=fn,clearTimeout(){},setInterval(){},scrollTo(){},addEventListener:(k,fn)=>events[k]=fn})
 const run=s=>vm.runInContext(s,context)
 const [early,late]=source.replace("import(cdn+n+'.js')",'Promise.resolve(globalThis.api)').split('//BOOT_HERE')
 for(const js of early.split('\n;\n'))if(js.trim())run(js)
 await run('Promise.all([ROFeed.boot(),LootFeed.boot()])')
 for(const js of late.split('\n;\n'))if(js.trim())run(js)
 run('Object.assign(points,ep171Points);migrateEP171(S);migrateRound14(S);if(!localStorage.getItem(key))save();go(6)')
 return {run,buttons,panelLines,storage,opts,events,start:()=>run('ROCloud.start()'),receive:()=>receive(),
  login:u=>{currentUser=u;callback(u)},
  edit:name=>run('S.chars[0].name='+JSON.stringify(name)+';save()'),flush:()=>events.tick(),click:s=>buttons[s].onclick()}
}
async function test(){
 const lean=(await device(false)).run
 assert.equal(lean("D.filter(d=>d[7]).every(d=>dungeonBrief(d[9]).includes(d[7])&&dungeonBrief(d[9]).includes('loading=\"lazy\"'))"),true)
 assert.equal(lean("D.every(d=>rowsBy('DungeonStep',d[9]).every(x=>dungeonBrief(d[9]).includes(esc(x.action))))"),true)
 assert.match(lean("dungeonBrief('MD014')"),/dali 98\/141/)
 assert.equal(lean("dungeonBrief('T191')"),'')
 lean("quest('Q0491')")
 assert.match(lean("$('#directions').innerHTML"),/다음 단계/)
 assert.doesNotMatch(lean("$('#directions').innerHTML"),/quest-library/)
 const manifest=fs.readFileSync('sw.js','utf8')
 assert.doesNotMatch(manifest,/quest-library|mage\.png|divine-pride/)
 console.log('PASS dungeon commands and step text',lean('D.length'),'lazy maps, cache exclusions')
 assert.equal(lean('lootCatalog.length'),123)
 assert.equal(lean("huntMatch('1002681')"),'오래된 간식')
 assert.equal(lean("huntNames.filter(n=>dailyLootMatch(n,'로기도기')).length"),4)
 assert.equal(lean("huntNames.filter(n=>dailyLootMatch(n,'mu_fild03')).length"),8)
 assert.equal(lean("huntNames.filter(n=>dailyLootMatch(n,'나믄이')).length"),4)
 assert.equal(lean("lootTags('오래된 간식').join()"),'퀘스트용')
 assert.equal(lean("lootTags('로기도기 카드').join()"),'보관추천')
 assert.equal(lean("lootTags('쉐도우데오콘').includes('제작재료')"),true)
 const questApp=await device(false)
 const qrun=questApp.run
 qrun("quest('Q0491');$('#noteform').elements.note.value='리드쉬 확인';$('#forward').onclick();$('#forward').onclick()")
 assert.equal(qrun('c.notes.Q0491.step'),2)
 assert.equal(qrun('c.notes.Q0491.note'),'리드쉬 확인')
 assert.match(qrun("$('#directions').innerHTML"),/후보 좌표/)
 assert.match(qrun("$('#directions').innerHTML"),/\/navi ba_in01 208\/110/)
 qrun("go(0);quest('Q0491')")
 assert.equal(qrun("$('#noteform').dataset.step"),'2')
 qrun("$('#backStep').onclick()")
 assert.doesNotMatch(qrun("$('#directions').innerHTML"),/ba_in01 208\/110/)
 qrun("for(const q of Q){quest(q[0])}")
 console.log('PASS quest pages',qrun('Q.length'),'resume, navigation, candidate position')
 const dash=await device(false)
 dash.run("go(0);c.ids=[];c.hidden=[];c.personal=true")
 for(const [n,cycle] of ['매일 04시','3일','7일'].entries()){
  dash.run(`c.custom.T${n}=['숙제${n}',1,null,null,'${cycle}'];c.ids.push('T${n}')`)
 }
 dash.run("record('T1',now());render()")
 assert.equal(dash.run("cycleSummary().includes('1<small> / 1')"),true)
 for(const [n,cycle] of ['일일','3일','주간'].entries()){
  dash.run(`openCycle('${cycle}')`)
  assert.equal(dash.run("page"),2)
  assert.equal(dash.run("c.ids.filter(id=>matchesTab(id,tab)).join()"),'T'+n)
 }
 dash.run("choose('가능')")
 assert.equal(dash.run("c.ids.filter(id=>matchesTab(id,tab)).join()"),'T0,T2')
 dash.run("go(0);c.notes.Q0311={status:'진행중',step:2,note:'<test>'};render()")
 assert.match(dash.run('recentQuests()'),/3단계/)
 assert.match(dash.run('recentQuests()'),/&#60;test&#62;/)
 dash.run("c.notes.Q0311.status='완료'")
 assert.doesNotMatch(dash.run('recentQuests()'),/3단계/)
 dash.run("S.chars.push(mk('김잔영',110,'카게로우'));changeProfile({target:{value:'1'}})")
 assert.equal(dash.run('c.name'),'김잔영')
 assert.equal(dash.run('c.log.length'),0)
 assert.equal(dash.run("nextReset(Date.parse('2026-12-27T18:59:59Z'),daily)"),Date.parse('2026-12-27T19:00:00Z'))
 console.log('PASS cycles, availability, resume, escaping, character isolation, KST reset')
 const offline=await device(false);await offline.start()
 offline.edit('김잔영')
 assert.equal(offline.run('readRecord(localStorage.getItem(key)).chars[0].name'),'김잔영')
 assert.throws(()=>offline.run('readRecord("{}")'))
 const a=await device(),b=await device()
 await a.start()
 assert.ok(a.panelLines.some(t=>t.includes('클라우드 · 저장된 기록 없음')))
 assert.ok(a.panelLines.some(t=>t.includes('모험가 Lv.1')&&t.includes('기록 없음')))
 a.edit('김집착');a.run('ROCloud.paint()')
 assert.equal(record,undefined)
 assert.ok(a.panelLines.some(t=>t.includes('김집착 Lv.1')&&t.includes('기록 있음')))
 await a.click('이 기기 기록 사용')
 assert.equal(record.revision,1)
 // Backup failure must abort replacement without overwriting local or cloud data
 const failDev=await device(true,{failBackup:true})
 await failDev.start();failDev.edit('보존대상')
 await failDev.click('클라우드 기록 사용')
 assert.equal(failDev.run('S.chars[0].name'),'보존대상')
 assert.ok(failDev.panelLines.some(t=>t.includes('백업에 실패해 교체를 중단')))
 await failDev.click('이 기기 기록 사용')
 assert.equal(record.revision,1)
 // Normal enrollment on Device B + bidirectional task & quest sync + reload persistence
 await b.start()
 assert.ok(b.panelLines.some(t=>t.includes('클라우드 · 김집착 Lv.1')))
 await b.click('클라우드 기록 사용')
 assert.equal(b.run('S.chars[0].name'),'김집착')
 a.run("S.chars[0].notes.Q0311={step:2,status:'진행중',note:'A 메모'}; S.chars[0].log.push({id:'MD034',n:'지터벅',t:Date.now()})")
 a.edit('김잔영');await a.flush();b.receive()
 assert.equal(b.run("S.chars[0].notes.Q0311.step"),2)
 assert.equal(b.run("S.chars[0].notes.Q0311.note"),'A 메모')
 assert.equal(b.run("S.chars[0].log[0].id"),'MD034')
 assert.equal(b.run('S.chars[0].name'),'김잔영')
 // Device B edits quest step/memo & task -> Device A receives -> reload retains state
 b.run("S.chars[0].notes.Q0311={step:3,status:'진행중',note:'B 메모'}; S.chars[0].log.push({id:'MD002',n:'오크의 기억',t:Date.now()});save()")
 await b.flush();a.receive()
 assert.equal(record.revision,3)
 assert.equal(a.run("S.chars[0].notes.Q0311.step"),3)
 assert.equal(a.run("S.chars[0].notes.Q0311.note"),'B 메모')
 assert.equal(a.run("S.chars[0].log.length"),2)
 const bReload=await device(true,{storage:b.storage})
 await bReload.start()
 assert.equal(bReload.run("S.chars[0].notes.Q0311.step"),3)
 assert.equal(bReload.run("S.chars[0].notes.Q0311.note"),'B 메모')
 // Concurrent edit conflict stops auto-overwrite
 b.edit('오프라인');a.edit('PC');await a.flush()
 await b.flush() // stale revision must never overwrite PC
 assert.equal(record.revision,4)
 b.receive();assert.equal(b.run('S.chars[0].name'),'오프라인')
 assert.ok(b.panelLines.some(t=>t.includes('자동 동기화를 멈췄어요')))
 await b.click('클라우드 기록 사용')
 assert.equal(b.run('S.chars[0].name'),'PC')
 assert.ok(b.buttons['교체 전 JSON 저장'])
 // Quota exceeded error keeps local record and displays quota status
 nextTxError=Object.assign(Error('quota'),{code:'resource-exhausted'})
 a.edit('할당량테스트');await a.flush()
 assert.equal(a.run('S.chars[0].name'),'할당량테스트')
 assert.ok(a.panelLines.some(t=>t.includes('할당량 초과')))
 // Auth failure keeps local record
 const authFail=await device(true,{user:null,popupError:Object.assign(Error('blocked'),{code:'auth/popup-blocked'})})
 await authFail.start();authFail.edit('인증실패보존')
 await authFail.click('Google 로그인')
 assert.equal(authFail.run('S.chars[0].name'),'인증실패보존')
 assert.ok(authFail.panelLines.some(t=>t.includes('팝업이 차단됨')))
 // Logout retains local data; account switch A -> B -> A must never auto-upload
 await b.click('로그아웃')
 assert.equal(b.run('S.chars[0].name'),'PC')
 b.login({uid:'a',email:'a@example.org'});b.receive()
 await b.click('클라우드 기록 사용')
 b.login({uid:'b',email:'b@example.org'});b.edit('다른 계정')
 assert.ok(b.buttons['이 기기 기록 사용'])
 assert.equal(record.revision,4)
 b.login({uid:'a',email:'a@example.org'});b.receive()
 assert.equal(record.revision,4)
 assert.ok(b.buttons['이 기기 기록 사용'])
 // UX regressions: Lv.234 separated progress & locked fold, course summary, quest status sync, no null filter, backup reminder
 const ux=await device(false)
 ux.run("S.chars[0]=mk('김집착',234,'어비스체이서');prepare();go(0)")
 assert.match(ux.run('board()'),/가능한 것 중 0\//)
 assert.match(ux.run('board()'),/lockedFold/)
 assert.match(ux.run('board()'),/에피소드 체크하면 \+\d+개 열림/)
 ux.run('course()')
 assert.match(ux.run('dlg.innerHTML'),/60분 코스 · 총 \d+분/)
 assert.match(ux.run('dlg.innerHTML'),/완료<\/button>/)
 assert.doesNotMatch(ux.run('questPage()'),/<option>null<\/option>/)
 ux.run("quest('Q0491')")
 assert.match(ux.run('main.innerHTML'),/<option selected>시작 전<\/option>/)
 assert.match(ux.run('settings()'),/마지막 백업: 없음/)
 ux.run("localStorage.setItem(key+':lastBackup',String(now()))")
 assert.match(ux.run('settings()'),/마지막 백업:.*\(오늘\)/)
 console.log('PASS local, import, enrollment, backup-abort, bidirectional sync, reload, stale write, conflict, quota/auth errors, logout & A->B->A switch, UX regressions')
}
test().catch(e=>{console.error(e.stack.slice(-800));process.exitCode=1})
