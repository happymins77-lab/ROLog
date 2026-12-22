// 2026-12-22 · 바포메트 의뢰 기록과 ROLog 8차 자료
let lootTerm=''
const lootItems=[
 [
  "박쥐의 이빨",
  "아침이 아침밥 의뢰 · 과거 요구량 10개",
  "2018년 바포메트 기록입니다. 그날의 대상과 수량은 퀘스트창을 확인하세요.",
  "https://www.inven.co.kr/board/ro/1952/260661",
  "Q0320"
 ],
 [
  "메뚜기의 뒷다리",
  "아침이 아침밥 의뢰 · 과거 요구량 10개",
  "2018년 바포메트 기록입니다. 그날의 대상과 수량은 퀘스트창을 확인하세요.",
  "https://www.inven.co.kr/board/ro/1952/260661",
  "Q0320"
 ],
 [
  "클로버",
  "아침이 아침밥 의뢰 · 과거 요구량 10개",
  "2018년 바포메트 기록입니다. 그날의 대상과 수량은 퀘스트창을 확인하세요.",
  "https://www.inven.co.kr/board/ro/1952/260661",
  "Q0320"
 ],
 [
  "원숭이의 꼬리",
  "아침이 아침밥 의뢰 · 과거 요구량 10개",
  "2018년 바포메트 기록입니다. 그날의 대상과 수량은 퀘스트창을 확인하세요.",
  "https://www.inven.co.kr/board/ro/1952/260661",
  "Q0320"
 ],
 [
  "젤로피",
  "아침이 아침밥 의뢰 · 과거 요구량 10개",
  "2018년 바포메트 기록입니다. 그날의 대상과 수량은 퀘스트창을 확인하세요.",
  "https://www.inven.co.kr/board/ro/1952/260661",
  "Q0320"
 ],
 [
  "늙은 나무의 뿌리",
  "아침이 아침밥 의뢰 · 과거 요구량 10개",
  "2018년 바포메트 기록입니다. 그날의 대상과 수량은 퀘스트창을 확인하세요.",
  "https://www.inven.co.kr/board/ro/1952/260661",
  "Q0320"
 ],
 [
  "쥐의 꼬리",
  "아침이 아침밥 의뢰 · 과거 요구량 10개",
  "2018년 바포메트 기록입니다. 그날의 대상과 수량은 퀘스트창을 확인하세요.",
  "https://www.inven.co.kr/board/ro/1952/260661",
  "Q0320"
 ],
 [
  "새의 깃털",
  "아침이 아침밥 의뢰 · 과거 요구량 10개",
  "2018년 바포메트 기록입니다. 그날의 대상과 수량은 퀘스트창을 확인하세요.",
  "https://www.inven.co.kr/board/ro/1952/260661",
  "Q0320"
 ],
 [
  "독 송곳니",
  "아침이 아침밥 의뢰 · 과거 요구량 10개",
  "2018년 바포메트 기록입니다. 그날의 대상과 수량은 퀘스트창을 확인하세요.",
  "https://www.inven.co.kr/board/ro/1952/260661",
  "Q0320"
 ],
 [
  "튼튼한 넝쿨",
  "막사 수리하기",
  "과거 의뢰 기준 튼튼한 넝쿨과 평범한 나뭇가지 각 20개를 준비해 디에고에게 돌아간다. · 국내 구자료 · 수집 구간만, 현행 미확인",
  "https://m.inven.co.kr/board/ro/1947/64433",
  "Q0154"
 ],
 [
  "평범한 나뭇가지",
  "막사 수리하기",
  "주둔지 서쪽 9시 방향 필드의 나무를 조사해 평범한 나뭇가지를 확보한다. · 국내 구자료 · 수집 구간만, 현행 미확인",
  "https://m.inven.co.kr/board/ro/1952/295881?sterm=9703198&stype=content&svalue=ep",
  "Q0154"
 ],
 [
  "망가진 코어",
  "코어 수집",
  "망가진 코어를 최소 10개 모은다. · B 국내 공략(2019) · 부분 경로 · 좌표 및 현행 미검증",
  "https://www.inven.co.kr/board/ro/1951/4782?p=23",
  "Q0337"
 ],
 [
  "깨끗한 뼈",
  "거상과의 계약",
  "깨끗한 뼈 등 허용된 한 종류를 5개 모아 교환한다. 보상 수량은 자료 내 불일치. · 국내 과거 자료 · 부분 안내 · 현행 실측 전",
  "https://www.inven.co.kr/board/ro/1951/4098",
  "Q0085"
 ],
 [
  "제젤로피",
  "제제링과 제젤로피",
  "제젤로피 30개를 모아 마을 동쪽에서 제출한다. · 국내 과거 자료 · 부분 안내 · 현행 실측 전",
  "https://www.inven.co.kr/board/ro/1951/1267",
  "Q0070"
 ],
 [
  "악마의 뼈",
  "동의 부탁 – 뼈다귀를 모아줘!",
  "악마의 뼈 10개와 성수 10개를 준비해 정제 절차를 확인한다. · 국내 과거 자료 · 부분 안내 · 현행 실측 전",
  "https://www.inven.co.kr/board/ro/1951/1267",
  "Q0074"
 ],
 [
  "성수",
  "동의 부탁 – 뼈다귀를 모아줘!",
  "악마의 뼈 10개와 성수 10개를 준비해 정제 절차를 확인한다. · 국내 과거 자료 · 부분 안내 · 현행 실측 전",
  "https://www.inven.co.kr/board/ro/1951/1267",
  "Q0074"
 ],
 [
  "초록포션",
  "숲 속의 비밀",
  "초록포션 1개를 준비하고 채집된 표본 10개의 수집 여부를 확인한다. · 국내 과거 자료 · 부분 안내 · 현행 실측 전",
  "https://www.inven.co.kr/board/ro/1951/4004",
  "Q0061"
 ],
 [
  "형광색의 액체",
  "일루시온 추적기",
  "형광색의 액체와 깨진 검을 각각 10개 준비한다. · B 국내 인벤 · 부분 안내 · 현행 미검증",
  "https://www.inven.co.kr/board/ro/1951/4782",
  "Q0333"
 ],
 [
  "깨진 검",
  "일루시온 추적기",
  "형광색의 액체와 깨진 검을 각각 10개 준비한다. · B 국내 인벤 · 부분 안내 · 현행 미검증",
  "https://www.inven.co.kr/board/ro/1951/4782",
  "Q0333"
 ],
 [
  "불타는 벌레 껍질",
  "표본 채집 / 해독",
  "차원 이동 이후 화염분지에서 타마린을 찾는다. 화염동굴 입장용으로 불타는 벌레 껍질 50개와 맛있는 줄기 25개를 준비한다. · 국내 공략 · 부분 안내 · 미실측",
  "https://www.inven.co.kr/board/ro/1951/4007",
  "Q0226"
 ],
 [
  "맛있는 줄기",
  "표본 채집 / 해독",
  "차원 이동 이후 화염분지에서 타마린을 찾는다. 화염동굴 입장용으로 불타는 벌레 껍질 50개와 맛있는 줄기 25개를 준비한다. · 국내 공략 · 부분 안내 · 미실측",
  "https://www.inven.co.kr/board/ro/1951/4007",
  "Q0226"
 ],
 [
  "이그드라실의 열매",
  "메신저",
  "국내 공략 기준 스플랑디드 228/162, 이그드라실의 열매 3개 준비. 맵 코드는 미확인. · 국내 공략 · 부분 안내 · 미실측",
  "https://www.inven.co.kr/board/ro/1951/4007",
  "Q0166"
 ],
 [
  "고급 차",
  "디엔의 고급차",
  "클라나 네미에리 2층 경비대장 의뢰용으로 고급 차 1개 준비. 구공략상 보상은 슈발츠 명예의 증표 3개 및 기본·직업 경험치 각 15만. · 국내 공략 · 부분 안내 · 미실측",
  "https://www.inven.co.kr/board/ro/5124/2362",
  "Q0485"
 ],
 [
  "오래된 편지",
  "리드쉬의 오래된 편지",
  "클라나 네미에리 2층 경비대장 의뢰용으로 오래된 편지 1개 준비. 구공략상 보상은 슈발츠 명예의 증표 3개 및 기본·직업 경험치 각 15만. · 국내 공략 · 부분 안내 · 미실측",
  "https://www.inven.co.kr/board/ro/5124/2362",
  "Q0486"
 ],
 [
  "번쩍이는 링",
  "코트네스의 번쩍이는 링",
  "클라나 네미에리 2층 경비대장 의뢰용으로 번쩍이는 링 4개 준비. 구공략상 보상은 슈발츠 명예의 증표 3개 및 기본·직업 경험치 각 15만. · 국내 공략 · 부분 안내 · 미실측",
  "https://www.inven.co.kr/board/ro/5124/2362",
  "Q0487"
 ],
 [
  "통신칩",
  "예비 부품 수급",
  "고장난 베타를 처치해 통신칩 10개를 모은다. 공략 기록은 티켓 2개. · 국내 공략 발췌 · 부분 안내 · 미실측",
  "https://m.inven.co.kr/board/ro/1951/4782?iskin=ro&p=19",
  "Q0338"
 ]
]
const lootNorm=s=>s.replace(/\s/g,'').toLowerCase()
function lootFind(s){
 const t=lootNorm(s)
 return lootItems.find(x=>lootNorm(x[0])===t)||lootItems.slice(0,9).find(x=>lootNorm(x[0]).replace('의','')===t)
}
function lootExact(s){return lootFind(s)||roDB.Reward.some(x=>lootNorm(x.item)===lootNorm(s))}
function lootPage(){
 return `<div class="lootPage"><section><small>바포메트 · 아이템 용도 검색</small>
 <h2>잡템 판별</h2><input id="loot-q" type="search" maxlength="100" aria-label="아이템 이름" placeholder="예: 박쥐의 이빨" autocomplete="off">
 <div id="loot-chips"></div></section>
 <div id="loot-results" aria-live="polite"></div>
 <section><details><summary>여분 판매가 비교</summary>
 <p>필요한 수량을 제외하고, 같은 아이템의 개당 매입가를 입력하세요. 판매 노점 호가와 구분하세요.</p>
 <label>상점 매입가 (제니)<input id="loot-npc" type="number" min="1" inputmode="numeric"></label>
 <label>바포메트 구매 노점 단가 (제니)<input id="loot-bid" type="number" min="1" inputmode="numeric"></label>
 <output id="loot-advice"></output></details></section>
 <small>등록 재료 ${lootItems.length}종 · 공략과 보상 후보 포함 · 전체 제작식과 실시간 거래량은 미지원</small></div>`
}
function mountLoot(){
 const el=id=>document.getElementById('loot-'+id),q=el('q'),out=el('results'),norm=lootNorm,key=s=>norm(s).replace(/의/g,'')
 const items=lootItems,rewards=roDB.Reward.map(x=>[x.item,x.콘텐츠명,x.url]),steps=roDB.Research.map(x=>[x.action,x.콘텐츠명,x.url])
 q.value=lootTerm
 function chooseList(){put(el('chips'),'button','전체 목록').onclick=()=>{q.value='';draw()}}
function put(p,t,v){let a=document.createElement(t);a.textContent=v;p.append(a);return a}
function url(p,t,u){if(!/^https?:/.test(u))return;let a=put(p,'a',t);a.href=u;a.target='_blank';a.rel='noopener'}
function choose(p,n){put(p,'button',n).onclick=()=>{q.value=n;draw()}}
for(let n of ['박쥐이빨','깨진 검','성수','바르밀 티켓'])choose(el('chips'),n)
chooseList()
const find=lootFind
function draw(){
 lootTerm=q.value;out.replaceChildren();for(let id of ['bid','npc'])el(id).value='';el('advice').textContent=''
 let s=q.value.trim(),x=find(s),n=x?x[0]:s,t=key(n),p=put(out,'section','')
 if(!norm(n)){put(p,'h2','등록 재료 목록');items.forEach(a=>choose(p,a[0]));return}
 let hits=rewards.filter(a=>norm(a[0])===norm(n)),more=[...new Set([...items,...rewards].map(a=>a[0]).filter(a=>a!==n&&t&&key(a).includes(t)))]
 put(p,'strong',x?'보관 권장':hits.length?'보상 기록 있음 · 판매 보류':'용도 확인 필요 · 판매 보류').className=x?'':'wait'
 put(p,'h2',n)
 if(x){put(p,'b',x[1]);put(p,'p',x[2]);url(p,'퀘스트 근거 ↗',x[3]);if(quests[x[4]]) put(p,'button','관련 퀘스트 열기').onclick=()=>quest(x[4])}
 if(n==='박쥐의 이빨'){put(p,'p','공식 도서관은 무기 제조 용도를 명시합니다. 구체적인 제작식은 미확인입니다.');url(p,'공식 아이템 913 ↗','https://ro.gnjoy.com/guide/runemidgarts/itemview.asp?ID=913&itemSeq=7')}
 if(!x)put(p,'p','입력한 이름과 일치하는 필수 재료 기록이 없습니다. 다른 제작·교환 용도가 있을 수 있습니다.')
 if(more.length){let b=put(out,'section','');put(b,'b','비슷한 이름 · 선택해서 확인');put(b,'br','');more.forEach(v=>choose(b,v))}
 let m=put(out,'section','');put(m,'b','유저 거래 · 현재 수요 미확인');put(m,'p','공식 거래현황에서 바포메트 서버와 구매 노점을 확인하세요. 등록 가격만으로 판매 빈도를 알 수 없습니다.')
 url(m,'공식 거래현황에서 검색 ↗','https://ro.gnjoy.com/itemDeal/dealSearch.asp?svrID=-1&itemFullName='+encodeURIComponent(n.slice(0,120)))
 let refs=steps.filter(a=>t.length>=2&&key(a[0]).includes(t))
 if(hits.length||refs.length){let b=put(out,'section','');put(b,'b','관련 기록 · 재료 여부와 별개');for(let a of hits)url(b,'보상 후보 · '+a[1]+' ↗',a[2]);for(let a of refs){put(b,'p',a[0]);url(b,a[1]+' ↗',a[2])}}
}
function compare(){let a=+el('npc').value,b=+el('bid').value;el('advice').textContent=!(Number.isSafeInteger(a)&&Number.isSafeInteger(b)&&a>0&&b>0&&norm(q.value))?'아이템과 두 가격을 입력하세요.':b>a?'구매 노점이 개당 '+(b-a).toLocaleString()+'제니 높습니다. 매입 수량을 확인하세요.':a>b?'상점이 개당 '+(a-b).toLocaleString()+'제니 높습니다. 용도를 확인한 여분만 상점 판매를 고려하세요.':'두 단가가 같습니다.'}
q.oninput=draw;el('npc').oninput=el('bid').oninput=compare;draw()

}
