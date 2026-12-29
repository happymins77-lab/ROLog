// node sync.test.cjs — actual ROLog scripts, fake DOM & Firebase transport.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const files=['data','database','delta','seed','loot-feed','feed','ep171','ep21','library','install','loot','cloud','app','research','points','scan']
const source=files.map(name=>fs.readFileSync(name+'.js','utf8')+(name==='feed'?'\n//BOOT_HERE':'')).join('\n;\n')
let record
async function device(enabled=true){
 const events={},storage=new Map(),buttons={}
 const element=()=>({elements:{note:{value:""},st:{value:""}},querySelector:s=>s==='select'?{}:null,querySelectorAll:()=>[],after(){},lastElementChild:{querySelector:()=>({})},style:{},dataset:{},addEventListener(){},insertAdjacentHTML(){},setAttribute(){},close(){},replaceChildren(){for(let k of Object.keys(buttons))delete buttons[k]},append(b){buttons[b.textContent]=b}})
 const nodes={},document={addEventListener(){},body:element(),getElementById:()=>nodes.cloud??=element(),createElement:element,
 querySelector:s=>s.includes(':focus')?null:nodes[s]??=element(),querySelectorAll:()=>[]}
 const snapshot=()=>({metadata:{},exists:()=>!!record,data:()=>record})
 let receive,callback
 const api={initializeApp(){},getFirestore(){},getAuth:()=>({currentUser:{uid:'a',email:'a@example.org'}}),
  onAuthStateChanged(a,fn){callback=fn;fn(a.currentUser)},doc:(_,path,uid)=>uid,
  onSnapshot(ref,opts,fn){receive=()=>fn(snapshot());receive();return ()=>{}},
  runTransaction:async(_,fn)=>fn({get:async()=>snapshot(),set:(_,value)=>{record=value}})}
 const context=vm.createContext({api,document,window:{ROLOG_FIREBASE:enabled?{apiKey:'test',projectId:'test',authDomain:'test',appId:'test'}:null},
 location:new URL('https://test.invalid/ROLog/'),navigator:{},matchMedia:()=>({matches:false}),
 localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
 URL,Blob,console,confirm:()=>true,setTimeout:fn=>events.tick=fn,clearTimeout(){},setInterval(){},scrollTo(){},addEventListener:(k,fn)=>events[k]=fn})
 const run=s=>vm.runInContext(s,context)
 const [early,late]=source.replace("import(cdn+n+'.js')",'Promise.resolve(globalThis.api)').split('//BOOT_HERE')
 for(const js of early.split('\n;\n'))if(js.trim())run(js)
 await run('Promise.all([ROFeed.boot(),LootFeed.boot()])')
 for(const js of late.split('\n;\n'))if(js.trim())run(js)
 run('Object.assign(points,ep171Points);migrateEP171(S);migrateRound14(S);save();go(6)')
 return {run,buttons,start:()=>run('ROCloud.start()'),receive:()=>receive(),login:u=>callback(u),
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
 const walk=(await device(false)).run
 assert.equal(walk("EP21.ids.length"),10)
 assert.equal(walk("EP21.ids.indexOf('Q0411')<EP21.ids.indexOf('Q0410')"),true)
 assert.equal(walk("candidates('2차 교단 잠입 신전 2층으로')[0].q[0]"),'Q0408')
 assert.equal(walk("matches('벨레로피').at(1).some(q=>q[0]==='Q21005')"),true)
 walk("ep21Index()")
 assert.match(walk("$('#result').innerHTML"),/기믈레 잠입/)
 walk("c.notes.Q0408={note:'탄',step:1,status:'진행중'};quest('Q0408')")
 assert.equal(walk("$('#noteform').dataset.step"),'4')
 walk("$('#noteform').elements.note.value='탄';$('#stagePicker').onchange({target:{value:'1'}})")
 assert.match(walk("$('#directions').innerHTML"),/jor_tmple1 238.268/)
 walk("quest('Q0408')")
 assert.equal(walk("$('#noteform').dataset.step"),'1')
 assert.equal(walk("c.notes.Q0408.note"),'탄')
 walk("$('#stagePicker').onchange({target:{value:'12'}});$('#forward').onclick()")
 assert.equal(walk("questView.id"),'Q0409')
 assert.match(walk("$('#directions').innerHTML"),/jor_albe 191.186/)
 walk("for(const id of EP21.ids){quest(id);for(const [j,x] of EP21.routes[id].entries()){if(EP21.routes[id].length>1)$('#stagePicker').onchange({target:{value:String(j)}});const html=$('#directions').innerHTML;if(!html.includes(esc(x.action))||x.map&&!html.includes('/navi '+x.map+' '+x.x+'/'+x.y))throw Error(id+' step '+j)}}")
 console.log('PASS EP21 ordered guide, legacy resume, OCR, stage picker, text and map commands',walk("Object.values(EP21.routes).flat().length"),walk("Object.values(EP21.routes).flat().filter(x=>x.map).length"))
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
 await a.start();a.edit('김집착')
 assert.equal(record,undefined)
 await a.click('이 기기 기록 사용')
 assert.equal(record.revision,1)
 await b.start();await b.click('클라우드 기록 사용')
 assert.equal(b.run('S.chars[0].name'),'김집착')
 a.run("S.chars[0].notes.Q0311={step:2,status:'진행중'}; S.chars[0].log.push({id:'MD034',t:Date.now()})")
 a.edit('김잔영');await a.flush();b.receive()
 assert.equal(b.run("S.chars[0].notes.Q0311.step"),2)
 assert.equal(b.run("S.chars[0].log[0].id"),'MD034')
 assert.equal(b.run('S.chars[0].name'),'김잔영')
 b.edit('오프라인');a.edit('PC');await a.flush()
 await b.flush() // stale revision must never overwrite PC
 assert.equal(record.revision,3)
 b.receive();assert.equal(b.run('S.chars[0].name'),'오프라인')
 await b.click('클라우드 기록 사용')
 assert.equal(b.run('S.chars[0].name'),'PC')
 assert.ok(b.buttons['교체 전 JSON 저장'])
 b.login({uid:'b'});b.edit('다른 계정')
 assert.ok(b.buttons['이 기기 기록 사용'])
 assert.equal(record.revision,3)
 console.log('PASS local, import, enrollment, live sync, stale write, conflict recovery, account switch')
}
test().catch(e=>{console.error(e.stack.slice(-800));process.exitCode=1})
