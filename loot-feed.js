// The feed adds verified item facts to the built-in catalog, never executable code.
const LootFeed=(()=>{
 const source='https://raw.githubusercontent.com/happymins77-lab/ROLog/feature/rolog-2-preview/updates/loot/'
 const seed=[
 {
  "id": 25729,
  "name": "쉐도우데오콘",
  "date": "20261228",
  "drops": [
   {
    "mob": "22687",
    "name": "로기도기",
    "zone": "볼룬드 평야",
    "map": "mu_fild02",
    "url": "https://ragnaplace.com/ko/ro/kr/mob/22687/22687",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   },
   {
    "mob": "22687",
    "name": "로기도기",
    "zone": "볼룬드 숲",
    "map": "mu_fild03",
    "url": "https://ragnaplace.com/ko/ro/kr/mob/22687/22687",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   }
  ],
  "uses": []
 },
 {
  "id": 300764,
  "name": "로기도기 카드",
  "date": "20261228",
  "drops": [
   {
    "mob": "22687",
    "name": "로기도기",
    "zone": "볼룬드 평야",
    "map": "mu_fild02",
    "url": "https://ragnaplace.com/ko/ro/kr/mob/22687/22687",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   },
   {
    "mob": "22687",
    "name": "로기도기",
    "zone": "볼룬드 숲",
    "map": "mu_fild03",
    "url": "https://ragnaplace.com/ko/ro/kr/mob/22687/22687",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   }
  ],
  "uses": [
   {
    "tag": "보관추천",
    "note": "장비 장착용 카드 · 일반 잡템과 분리하세요.",
    "url": "https://ragnaplace.com/ko/ro/kr/mob/22687/22687",
    "status": "외부 kRO 자료"
   }
  ]
 },
 {
  "id": 300766,
  "name": "나믄새 카드",
  "date": "20261229",
  "drops": [
   {
    "mob": "22689",
    "name": "나믄새",
    "zone": "볼룬드 숲",
    "map": "mu_fild03",
    "url": "https://ragnaplace.com/ko/kro/mob/22689/22689",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   }
  ],
  "uses": [
   {
    "tag": "보관추천",
    "note": "장비 장착용 카드. 일반 수집품과 구분한다.",
    "url": "https://ro.gnjoy.com/news/notice/View.asp?BBSMode=10001&curpage=2&seq=8339",
    "status": "국내 공식 카드 명칭 확인 · 보관 분류"
   },
   {
    "tag": "보관추천",
    "note": "왼쪽 장신구용. 나믄이 카드와 세트 장착 시 명중 물리 피해 옵션이 추가되는 것으로 표시된다.",
    "url": "https://ragnaplace.com/vi/kro/item/300766",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   }
  ]
 },
 {
  "id": 300767,
  "name": "나믄이 카드",
  "date": "20261228",
  "drops": [
   {
    "mob": "22690",
    "name": "나믄이",
    "zone": "용지락 1층",
    "map": "mu_dun01",
    "url": "https://ragnaplace.com/ko/kro/mob/22690",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   }
  ],
  "uses": [
   {
    "tag": "보관추천",
    "note": "장비 장착용 카드 · 일반 잡템과 분리하세요.",
    "url": "https://ragnaplace.com/ko/kro/mob/22690",
    "status": "외부 kRO 자료"
   }
  ]
 },
 {
  "id": 300771,
  "name": "빠르손 카드",
  "date": "20261229",
  "drops": [
   {
    "mob": "22694",
    "name": "빠르손",
    "zone": "용지락 2층",
    "map": "mu_dun02",
    "url": "https://ragnaplace.com/ko/kro/mob/22694/22694",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   }
  ],
  "uses": [
   {
    "tag": "보관추천",
    "note": "장비 장착용 카드. 일반 수집품과 구분한다.",
    "url": "https://ro.gnjoy.com/news/notice/View.asp?BBSMode=10001&curpage=2&seq=8339",
    "status": "국내 공식 카드 명칭 확인 · 보관 분류"
   }
  ]
 },
 {
  "id": 300773,
  "name": "파이어클로 카드",
  "date": "20261229",
  "drops": [
   {
    "mob": "22696",
    "name": "파이어클로",
    "zone": "용지락 2층",
    "map": "mu_dun02",
    "url": "https://ragnaplace.com/ko/kro/mob/22696",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   }
  ],
  "uses": [
   {
    "tag": "보관추천",
    "note": "장비 장착용 카드. 일반 수집품과 구분한다.",
    "url": "https://ro.gnjoy.com/news/notice/View.asp?BBSMode=10001&curpage=2&seq=8339",
    "status": "국내 공식 카드 명칭 확인 · 보관 분류"
   },
   {
    "tag": "보관추천",
    "note": "갑옷 카드. 불소 카드 또는 폴니르 뮈르크 카드와 장착 조합이 있다.",
    "url": "https://ragnaplace.com/en/ro/kr/item/300773",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   }
  ]
 },
 {
  "id": 1000322,
  "name": "에텔 더스트",
  "date": "20261228",
  "drops": [
   {
    "mob": "22690",
    "name": "나믄이",
    "zone": "용지락 1층",
    "map": "mu_dun01",
    "url": "https://ragnaplace.com/ko/kro/mob/22690",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   }
  ],
  "uses": []
 },
 {
  "id": 1001980,
  "name": "연황색 할",
  "date": "20261229",
  "drops": [
   {
    "mob": "22687",
    "name": "로기도기",
    "zone": "볼룬드 평야",
    "map": "mu_fild02",
    "url": "https://ragnaplace.com/ko/ro/kr/mob/22687/22687",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   },
   {
    "mob": "22687",
    "name": "로기도기",
    "zone": "볼룬드 숲",
    "map": "mu_fild03",
    "url": "https://ragnaplace.com/ko/ro/kr/mob/22687/22687",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   },
   {
    "mob": "22694",
    "name": "빠르손",
    "zone": "용지락 2층",
    "map": "mu_dun02",
    "url": "https://ragnaplace.com/ko/kro/mob/22694/22694",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   }
  ],
  "uses": []
 },
 {
  "id": 1001982,
  "name": "보라색 할",
  "date": "20261229",
  "drops": [
   {
    "mob": "22692",
    "name": "가락손",
    "zone": "용지락 1층",
    "map": "mu_dun01",
    "url": "https://ragnaplace.com/ko/kro/mob/22692/22692",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   },
   {
    "mob": "22689",
    "name": "나믄새",
    "zone": "볼룬드 숲",
    "map": "mu_fild03",
    "url": "https://ragnaplace.com/ko/kro/mob/22689/22689",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   }
  ],
  "uses": []
 },
 {
  "id": 1001983,
  "name": "검은색 할",
  "date": "20261228",
  "drops": [
   {
    "mob": "22690",
    "name": "나믄이",
    "zone": "용지락 1층",
    "map": "mu_dun01",
    "url": "https://ragnaplace.com/ko/kro/mob/22690",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   }
  ],
  "uses": []
 },
 {
  "id": 1002681,
  "name": "오래된 간식",
  "date": "20261229",
  "drops": [
   {
    "mob": "22687",
    "name": "로기도기",
    "zone": "볼룬드 평야",
    "map": "mu_fild02",
    "url": "https://ragnaplace.com/ko/ro/kr/mob/22687/22687",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   },
   {
    "mob": "22687",
    "name": "로기도기",
    "zone": "볼룬드 숲",
    "map": "mu_fild03",
    "url": "https://ragnaplace.com/ko/ro/kr/mob/22687/22687",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   }
  ],
  "uses": [
   {
    "tag": "퀘스트용",
    "note": "뜨겁개! 더 뜨겁개!: 볼룬드 평야 로기도기 10마리와 오래된 간식 5개. 용지락 타마린 kindlbrk 205/117에 보고.",
    "url": "https://www.divine-pride.net/database/npc/77072/hidden-unknown",
    "status": "외부 kROM 한국어 퀘스트 문구 · 바포메트 미실측"
   }
  ]
 },
 {
  "id": 1002682,
  "name": "나믄깃",
  "date": "20261229",
  "drops": [
   {
    "mob": "22689",
    "name": "나믄새",
    "zone": "볼룬드 숲",
    "map": "mu_fild03",
    "url": "https://ragnaplace.com/ko/kro/mob/22689/22689",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   }
  ],
  "uses": []
 },
 {
  "id": 1002683,
  "name": "푹신한 불티",
  "date": "20261229",
  "drops": [
   {
    "mob": "22688",
    "name": "파이어코튼",
    "zone": "볼룬드 숲",
    "map": "mu_fild03",
    "url": "https://ragnaplace.com/ko/kro/mob/22688/22688",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   }
  ],
  "uses": [
   {
    "tag": "퀘스트용",
    "note": "열 보존 장비 연구: 파이어코튼 10마리와 불티 3개를 삼라에게 제출. 수주·보고의 맵 코드가 달라 좌표는 확정 보류.",
    "url": "https://www.divine-pride.net/database/npc/77072/hidden-unknown",
    "status": "외부 kROM 한국어 퀘스트 문구 · 맵 코드 충돌 · 미실측"
   }
  ]
 },
 {
  "id": 1002685,
  "name": "단단한 돌상자",
  "date": "20261229",
  "drops": [
   {
    "mob": "22696",
    "name": "파이어클로",
    "zone": "용지락 2층",
    "map": "mu_dun02",
    "url": "https://ragnaplace.com/ko/kro/mob/22696",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   }
  ],
  "uses": []
 },
 {
  "id": 1002686,
  "name": "나믄재",
  "date": "20261228",
  "drops": [
   {
    "mob": "22690",
    "name": "나믄이",
    "zone": "용지락 1층",
    "map": "mu_dun01",
    "url": "https://ragnaplace.com/ko/kro/mob/22690",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   }
  ],
  "uses": []
 },
 {
  "id": 1002690,
  "name": "단단한 빠루",
  "date": "20261229",
  "drops": [
   {
    "mob": "22694",
    "name": "빠르손",
    "zone": "용지락 2층",
    "map": "mu_dun02",
    "url": "https://ragnaplace.com/ko/kro/mob/22694/22694",
    "status": "외부 kRO 자료 · 바포메트 미실측"
   }
  ],
  "uses": []
 }
]
 const kinds=['유저판매','보관추천','제작재료','퀘스트용','상점판매']
 const validString=x=>typeof x==='string'&&!!x.trim()&&!Object.hasOwn(Object.prototype,x)&&!/[<>]/.test(x)
 function merge(previous,changes){
  const rows=new Map(previous.map(x=>[x.id,x])),seen=new Set()
  for(const x of changes){
   if(!Number.isSafeInteger(x.id)||x.id<1||seen.has(x.id)||!validString(x.name)||!/^20\d{6}$/.test(x.date)
     ||!Array.isArray(x.drops)||!Array.isArray(x.uses)||!(x.drops.length+x.uses.length))throw Error('Invalid loot item')
   seen.add(x.id)
   const prev=rows.get(x.id)
   if(prev&&(x.name!==prev.name||x.date<prev.date))throw Error('Stale or renamed item')
   for(const fact of [...x.drops,...x.uses]){
    if(!validString(fact.status)||!/^https:\/\//.test(fact.url)||!new URL(fact.url).hostname)throw Error('Missing evidence')
   }
   for(const d of x.drops)if(!/^\d+$/.test(d.mob)||![d.name,d.zone,d.map].every(validString))throw Error('Invalid monster')
   for(const u of x.uses)if(!kinds.includes(u.tag)||!validString(u.note))throw Error('Invalid use')
   if(x.uses.some(u=>u.tag==='상점판매')&&(x.uses.length!==1||x.name.endsWith(' 카드')))throw Error('Conflicting sale advice')
   rows.set(x.id,x)
  }
  const list=[...rows.values()].sort((a,b)=>a.id-b.id)
  if(new Set(list.map(x=>x.name.replace(/\s/g,''))).size!==list.length)throw Error('Duplicate name')
  return list
 }
 const base=merge([],seed)
 let rows=base,stamp='20261229',busy=false,staged=false,notice=''
 const scope=()=>new URL('./',location.href).href
 const cache=()=>caches.open('rolog-loot-v1:'+scope())
 const key=()=>scope()+'__loot_snapshot'
 const info=()=>notice||'잡템 DB '+stamp
 function report(s){
  notice=s
  document.querySelectorAll('[data-loot-date]').forEach(el=>el.textContent=info())
 }
 async function restore(){
  const res=await (await cache()).match(key())
  if(res){
   const saved=await res.json()
   if(await Delta.digest(saved.rows)===saved.hash&&/^20\d{6}$/.test(saved.date)){
    saved.rows=merge(base,saved.rows)
    if(await Delta.digest(saved.rows)===saved.hash)return saved
   }
  }
  return {rows:base,date:'20261229',hash:await Delta.digest(base)}
 }
 async function boot(){
  try{const x=await restore();rows=x.rows;stamp=x.date}catch{}
 }
 async function read(name){
  const res=await fetch(source+name,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)})
  if(!res.ok)throw Error('Loot offline')
  return res.json()
 }
 async function check(){
  if(staged||busy||!navigator.onLine||!window.isSecureContext)return
  busy=true
  try{
   const sync=async()=>{
    const head=await read('latest.json')
    let next=await restore()
    const start=head.chain.findIndex(x=>x.hash===next.hash)
    if(start<0)throw Error('Loot history mismatch')
    for(const entry of head.chain.slice(start+1)){
     if(!/^[a-f0-9]{64}$/.test(entry.hash)||!/^20\d{6}$/.test(entry.date)||entry.date<next.date)throw Error('Invalid version')
     const patch=await read(entry.hash+'.json')
     if(patch.from!==next.hash)throw Error('Wrong parent')
     const merged=merge(next.rows,patch.items)
     if(await Delta.digest(merged)!==entry.hash)throw Error('Invalid loot delta')
     next={rows:merged,...entry}
    }
    if(next.hash!==head.chain.at(-1).hash)throw Error('Incomplete history')
    if(next.hash!==await Delta.digest(rows)){
     await (await cache()).put(key(),Response.json(next))
     staged=true
     report('잡템 DB '+next.date+' 준비 완료 · 다시 열면 적용')
     if(page===0&&!dlg.open&&!document.hidden&&!document.querySelector('input:focus,textarea:focus,select:focus'))location.reload()
     else msg('새 잡템 자료 준비 완료 · 다음 실행 시 적용')
    }else report('잡템 DB '+stamp+' · 최신')
   }
   if(navigator.locks)await navigator.locks.request(key(),sync);else await sync()
  }catch{report('잡템 DB '+stamp+' · 갱신 확인 실패, 기존 자료 사용')}
  finally{busy=false}
 }
 function watch(){
  check();addEventListener('online',check)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()})
  setInterval(()=>{if(!document.hidden)check()},3600000)
 }
 return {boot,check,watch,merge,info,get rows(){return rows}}
})()
if(typeof module!=='undefined')module.exports=LootFeed
