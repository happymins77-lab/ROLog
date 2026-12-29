const $=x=>document.querySelector(x),main=$('main'),dlg=$('dialog'),esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),key=location.protocol==='file:'?'rolog09':'rolog:'+new URL('./',location.href).pathname,now=()=>Date.now(),day=86400000,epoch=t=>Math.floor((t+5*3600000)/day)*day-5*3600000,fmt=t=>new Date(t).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit'}),db=Object.fromEntries(D.map(d=>[d[9],d])),quests=Object.fromEntries(Q.map(q=>[q[0],q])),mk=(name,lv,job,ids=[])=>({name,lv,job,ids,custom:{},log:[],notes:{},budget:60}),daily='매일 04시'
let S={i:0,dark:false,chars:[mk('모험가',1,'노비스')]},page=0,c,timer
try{S=JSON.parse(localStorage.getItem(key))||S}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(S));ROCloud.changed()}catch{$('#error').textContent='저장 공간에 접근할 수 없어요. 설정에서 백업하세요.'}}
const names=['🏠 홈','🧑 캐릭터','📋 오늘의 숙제','🏰 던전','📜 퀘스트','📊 기록','⚙ 설정','🎒 잡템 판별'],get=id=>db[id]||c.custom[id],last=id=>c.log.find(l=>l.id===id),period=id=>get(id)[4]
function msg(s,pet=false){clearTimeout(timer);$('#toast').innerHTML=(pet?'<img src=crown.webp>':'')+esc(s);timer=setTimeout(()=>$('#toast').innerHTML='',2000)}
function go(i){questView=null;if(i===0||i===2&&page!==2){tab='전체';offset=0};page=i;dlg.close();render();scrollTo(0,0)}
function baseRender(){c=S.chars[S.i];document.body.className=S.dark?'dark':'';$('#theme').textContent=S.dark?'🌙 다크 ▾':'☀️ 라이트 ▾';$('#profile').innerHTML=S.chars.map((x,i)=>'<option value="'+i+'" '+(i==S.i?'selected':'')+'>'+esc(x.name)+'　Lv.'+x.lv+' · '+esc(x.job)+'　| 바포메트</option>').join('');$('#menu').innerHTML=[0,1,2,3,4,7,5,6].map(i=>'<button data-page="'+i+'" class="'+(i===page?'sel':'')+'" onclick="go('+i+')">'+names[i]+'</button>').join('');if(page===4&&questView)return showQuest();main.innerHTML=[home,chars,taskList,dungeons,questPage,historyPage,settings,lootPage][page]();if(page===7)mountLoot();if(page===3||page===4)filter()}
const changeProfile=e=>{S.i=+e.target.value;save();go(0)}
function modal(title,html){dlg.innerHTML='<div class="bar"><h2 class=grow>'+esc(title)+'</h2><button onclick="dlg.close()">닫기</button></div>'+html;dlg.showModal();dlg.scrollTop=0}
function toggle(id){if(block(id)==='완료')c.log.splice(c.log.indexOf(last(id)),1);else if(!block(id)){record(id,now());msg('대장, 하나 끝났다!',true)}refresh()}
const icons={MD034:'💗',MD002:'💀',MD028:'💎',MD057:'🚀',MD016:'📕',MD014:'🏆'},mins=id=>c.times?.[id]||({MD034:6,MD002:12,MD028:10,MD057:9,MD016:8,MD014:12}[id]||15)
function route(){let left=c.budget,r=[];for(let id of c.ids.filter(x=>!block(x)&&(!hold.has(x)||pref(x).p)).sort((x,y)=>Number(!!pickFor(y))-Number(!!pickFor(x))||mins(x)-mins(y)))if(mins(id)<=left){r.push(id);left-=mins(id)}return r}
function course(){
 let r=route(),total=r.reduce((n,id)=>n+mins(id),0),left=Math.max(0,c.budget-total),lockedCnt=c.ids.filter(id=>block(id).startsWith('🔒')).length
 let note=r.length?(left>0?(lockedCnt?`여유 ${left}분 · 선행 확인(${lockedCnt}개)을 열면 더 채울 수 있어요.`:`여유 ${left}분 · 지금 가능한 숙제를 모두 담았어요.`):'목표 시간에 맞춰 꽉 채웠어요.'):(lockedCnt?`지금 바로 가능한 숙제가 없어요. 선행 확인(${lockedCnt}개)을 먼저 열어 보세요.`:'시간에 맞는 가능한 숙제가 없어요.')
 modal('오늘의 추천 코스',`<form onsubmit="event.preventDefault();c.budget=+this.b.value;save();render();course()"><div class=bar>목표 시간 <input name=b style="width:90px" type=number required min=1 max=1440 value=${c.budget}>분 <button>재계산</button></div></form>
 <div class=courseSummary><b>${c.budget}분 코스 · 총 ${total}분</b><small>${note}</small></div>
 <p><small>추천 숙제부터 담고, 같은 그룹에서는 예상 시간이 짧은 순으로 골랐어요. 주기가 확정되지 않은 인던은 직접 설정 전까지 제외됩니다.</small></p>`+
 r.map(i=>`<div class=courseRow><button class="plain grow" onclick="detail('${i}')">${pickFor(i)?loot(pickFor(i)[3]):''} ${esc(get(i)[0])} · ${mins(i)}분</button><button class=cta onclick="toggle('${i}');course()">완료</button></div>`).join('')+
 (lockedCnt?`<button class=wide onclick="episodes()">에피소드 체크로 선행 열기 (+${lockedCnt}개)</button>`:''))
}
const link=(v,n)=>/^https?:/.test(v)?'<a target=_blank rel=noopener href="'+esc(v)+'">'+n+' ↗</a> ':''
function dungeonBrief(id){
 const d=db[id]
 if(!d)return ''
 const steps=rowsBy('DungeonStep',id),reward=R.find(x=>x[0]===id),battle=B.find(x=>x[0]===id)
 return `<div class=dguide>
 <div class=dsteps><h3>던전 공략 · ${d[1]==null?'레벨 확인 중':'Lv.'+esc(d[1])+' 이상'}</h3>
 <p><b>선행 조건</b> · ${esc(d[10])}</p>
 ${steps.length?'<ol>'+steps.map(x=>'<li>'+esc(x.action)+'<br><small>'+esc(x.status)+' '+link(x.url,'근거')+'</small></li>').join('')+'</ol>':'<p>내부 단계 미등록</p>'}
 <p>${esc(d[8])}</p>${link(d[14],'인벤')+link(d[15],'라그마야')}</div>
 <div class=dmap><h3>입장 위치 · ${esc(d[6])}</h3>
 ${d[7]?`<input class=wide aria-label="입장 이동 명령"  readonly onclick="this.select()" value="${esc(d[7])}"><button class=wide onclick="copyNav(this)">이동 명령 복사</button>
 ${npcMap(d[7],d[6])}`:'<p>입장 좌표 확인 중</p><small>'+esc(rowsBy('Dungeon',id)[0]?.추가근거)+'</small>'}</div></div>
 <details class=drefs><summary>보상 · 전투 정보 · 주기 근거</summary>
 ${reward?'<h3>보상</h3>'+esc(reward.slice(3,7).concat(reward[8]).filter(v=>v&&v!=='—').join(' · ')):''}
 ${battle?'<h3>전투 정보</h3><p>'+esc(battle.slice(2,7).join(' · '))+'</p>':''}
 ${dungeonInfo(id)}</details>`
}
async function copyNav(el){let a=el.previousElementSibling;a.select();try{await navigator.clipboard.writeText(a.value);el.textContent='복사 완료'}catch{el.textContent='선택된 내용을 복사하세요'}}
function eligible(){
 return D.filter(d=>d[1]!=null&&d[1]<=c.lv&&!(d[9]==='MD004'&&c.lv>60)&&!['제거 공지','반복 불가'].includes(d[4])).map(d=>d[9])
}
function prepare(){
 c.prefs??={};c.hidden??=[]
 const pool=eligible()
 if(!c.personal){
  c.personal=true
  if(!c.ids.length&&!c.hidden.length)c.ids=pool.filter(pickFor)
 }
 c.ids=[...new Set(c.ids)].filter(i=>get(i)&&!c.hidden.includes(i)&&get(i)[4]!=='제거 공지')
}
function rewardBrief(id){
 const r=R.find(x=>x[0]===id)
 return r?r.slice(3,6).filter(v=>v&&v!=='—').slice(0,2).join(', '):''
}
function isCycleUncertain(id){
 return (hold.has(id)||get(id)?.[4]==='미확인')&&!pref(id).p
}
function chooseTasks(){
 let pool=[...new Set([...eligible(),...c.ids,...Object.keys(c.custom)])]
 pool.sort((a,b)=>(Number(chosenHas(b))-Number(chosenHas(a)))||((get(b)?.[1]||0)-(get(a)?.[1]||0)))
 function chosenHas(id){return c.ids.includes(id)}
 let chosen=new Set(c.ids)
 modal('내 숙제 선택 · '+c.name,`<p>목록에서 빼도 기록은 남아요. 추천만 선택해도 직접 등록한 숙제는 유지돼요.</p>
 <div class=tools><button id=onlyPicks>추천만 선택</button><button id=allTasks>전체 선택</button><button id=clearTasks>모두 해제</button></div>
 <input placeholder="이름, 레벨 또는 주기 검색" id=pickSearch><div id=pickWarn class=warnBox hidden></div><div class=picklist></div><div class=tools><button onclick="manage()">기타 관리</button><button class=cta id=applyTasks></button></div>`)
 const draw=()=>{
  let visible=pool.filter(i=>norm(get(i)[0]+categoryLabel(i)+rewardBrief(i)).includes(norm($('#pickSearch').value)))
  $('.picklist').innerHTML=visible.map(i=>{
   const d=get(i),lv=d[1]!=null?'Lv.'+d[1]:'레벨 확인 중',rew=rewardBrief(i),needPre=needs(i)?(locked(i)?'선행 확인 필요':'선행 충족'):'선행 없음',uncertain=isCycleUncertain(i)
   return `<label><input type=checkbox value="${esc(i)}" ${chosen.has(i)?'checked':''}>${pickFor(i)?loot(pickFor(i)[3]):''}<span>${esc(d[0])}<small>${lv} · ${esc(categoryLabel(i))} · ${needPre}${uncertain?' · ⚠ 주기 확인 필요':''}${rew?'<br>보상: '+esc(rew):''}</small></span></label>`
  }).join('')||'<p>해당하는 숙제가 없어요.</p>'
  tally()
 }
 function tally(){
  $('#applyTasks').textContent=chosen.size+'개 저장'
  const warnCnt=[...chosen].filter(isCycleUncertain).length
  const box=$('#pickWarn')
  if(box){box.hidden=!warnCnt;box.textContent=warnCnt?`⚠ 주기가 확정되지 않은 항목 ${warnCnt}개가 포함되어 있어요. 던전 상세에서 주기를 직접 지정하기 전까지 추천 코스·재입장 계산에서 제외될 수 있어요.`:''}
 }
 $('.picklist').onchange=e=>{let el=e.target;el.checked?chosen.add(el.value):chosen.delete(el.value);tally()}
 $('#pickSearch').oninput=draw
 $('#onlyPicks').onclick=()=>{chosen=new Set(pool.filter(i=>db[i]?eligible().includes(i)&&pickFor(i):chosen.has(i)));draw()}
 $('#allTasks').onclick=()=>{chosen=new Set(pool);draw()}
 $('#clearTasks').onclick=()=>{chosen.clear();draw()}
 $('#applyTasks').onclick=()=>{
 c.ids=[...chosen];c.hidden=[...new Set([...c.hidden,...pool])].filter(i=>!chosen.has(i));tab='전체';refresh();msg('내 숙제 목록을 저장했어요')}
 draw()
}
function unlockList(){
 const pool=eligible().filter(needs).sort((a,b)=>Number(c.ids.includes(b))-Number(c.ids.includes(a)))
 const label=id=>gates[id]?.[0]
 modal('선행 조건 · '+c.name,`<p>실제로 입장 조건을 충족한 인던만 체크하세요. 직접 설정이 에피소드보다 우선해요. 자동 판단으로 되돌릴 수 있어요. 퀘스트 기록은 변경되지 않아요.</p>
 <select id=ep aria-label="조건 범위"><option>내 숙제</option><option>전체</option>${[...new Set(Object.values(gates).map(r=>r[0]))].sort((a,b)=>a.localeCompare(b,"ko",{numeric:true})).map(e=>'<option value="'+e+'">'+e+'</option>').join('')}</select>
 <div class=tools><button id=unlockShown>표시 항목 충족</button><button id=lockShown>미충족</button><button id=autoShown>자동 판단</button></div><div class=picklist></div>
 <button class=cta id=saveLocks>변경 저장</button>`)
 const changes=new Map()
 function draw(){
  let range=$('#ep').value
  let shown=pool.filter(id=>range==='전체'||(range==='내 숙제'?c.ids.includes(id):label(id)===range))
  $('.picklist').innerHTML=shown.map(id=>{
   let v=changes.has(id)?changes.get(id):pref(id).lock
   let yes=v==null?!autoLocked(id):!v
   return `<label><input type=checkbox value="${id}" ${yes?'checked':''}><span>${esc(get(id)[0])}<small>${v==null?'자동':'직접'} · ${esc(v==null?why(id,{...c,prefs:{}}):get(id)[10])}</small></span></label>`
  }).join('')||'<p>이 범위에서 확인할 인던이 없어요.</p>'
  function mark(v){shown.forEach(id=>changes.set(id,v));draw()}
  $('#unlockShown').onclick=()=>mark(false);$('#lockShown').onclick=()=>mark(true);$('#autoShown').onclick=()=>mark(null)
  $('#saveLocks').textContent='변경 저장 · '+changes.size+'건'
 }
 $('#ep').onchange=draw
 $('.picklist').onchange=e=>{let y=$('.picklist').scrollTop;changes.set(e.target.value,!e.target.checked);draw();$('.picklist').scrollTop=y}
 $('#saveLocks').onclick=()=>{for(let [id,lock] of changes)c.prefs[id]={...pref(id),lock};refresh();msg('선행 조건을 저장했어요')}
 draw()
}
function chars(){
 return '<section><h2>캐릭터 · 바포메트</h2>'+S.chars.map((x,i)=>`<div class=charRow><button class="plain grow" onclick="S.i=${i};save();go(0)">${i===S.i?'★ ':''}${esc(x.name)} · Lv.${x.lv} ${esc(x.job)}</button><div class=tools>
 <button aria-label="위로 이동" onclick="moveChar(${i},-1)" ${i?'':'disabled'}>↑</button><button aria-label="아래로 이동" onclick="moveChar(${i},1)" ${i===S.chars.length-1?'disabled':''}>↓</button>
 <button onclick="episodes(${i})">에피소드</button><button onclick="edit(${i})">수정</button><button onclick="edit(-1,${i})">설정 복제</button><button onclick="removeChar(${i})" ${S.chars.length===1?'disabled':''}>삭제</button></div></div>`).join('')+
 '<button class=cta onclick="edit(-1)">＋ 캐릭터 추가</button>'+(S.removed?'<button onclick="undoChar()">삭제 복구 · '+esc(S.removed.name)+'</button>':'')+'</section>'
}
function moveChar(i,delta){
 const current=c;S.chars.splice(i+delta,0,...S.chars.splice(i,1));S.i=S.chars.indexOf(current);save();render()
}
function removeChar(i){
 if(S.chars.length<2||!confirm(S.chars[i].name+' 캐릭터를 삭제할까요? 마지막으로 삭제한 캐릭터 한 명만 복구할 수 있어요.'))return
 S.removed=S.chars.splice(i,1)[0];S.i=Math.max(0,S.chars.indexOf(c));save();render()
}
function undoChar(){S.chars.push(S.removed);delete S.removed;save();render()}
const roJobs=['드래곤나이트','마이스터','쉐도우크로스','아크메이지','카디날','윈드호크','임페리얼가드','바이오로','어비스체이서','엘레멘탈마스터','인퀴지터','트루바두르','트루베르','하이퍼노비스','스카이엠퍼러','소울어세틱','신키로','시라누이','나이트워치','스피릿핸들러','룬나이트','로열가드','미케닉','제네릭','길로틴크로스','쉐도우체이서','워록','소서러','아크비숍','수라','레인저','민스트럴','원더러','성제','소울리퍼','카게로우','오보로','리벨리온','소환사','노비스']
function cleanEp(ep){return !ep||ep==='null'?'기타':ep}
function cleanNote(s){return String(s||'').replace(/관리명/g,'별칭').replace(/바포메트 미실측/g,'서버별 차이 가능')}
function questTrust(q){
 const id=q[0]
 if(rowsBy('Research',id).some(r=>/공식|검증|확인/.test(r.status||'')&&!/미확인|보류|충돌/.test(r.status||'')))return '검증됨'
 if(routes[id]||guides[id]||id==='Q0160')return '검증됨'
 return '확인 중'
}
function edit(i,copy){
 let src=S.chars[copy],x=src||S.chars[i]||mk('',1,'')
 const isFirst=i<0||(x.name==='모험가'&&x.lv===1&&!x.log.length&&!x.ids.length)
 modal('캐릭터 정보',`<form id=charForm>${src?'<p>숙제 목록과 즐겨찾기, 주기를 복사합니다. 완료 기록, 선행 조건, 퀘스트 메모는 새로 시작합니다.</p>':''}
 <label>이름<input name=n required maxlength=20 value="${src?'':esc(x.name)}"></label>
 <label>직업<input name=j required maxlength=22 list=jobList autocomplete=off placeholder="직업 선택 또는 직접 입력" value="${esc(x.job)}"><datalist id=jobList>${roJobs.map(j=>'<option value="'+j+'">').join('')}</datalist></label>
 <label>레벨<input name=l required type=number min=1 max=999 value="${x.lv}"></label>
 ${isFirst?`<label>이미 완료한 에피소드 (선택)<select name=ep><option value="">나중에 에피소드에서 설정</option>${epList.filter(e=>!e.startsWith('CH')).map(e=>'<option value="'+e+'">EP '+e+'까지 완료</option>').join('')}</select><small>완료한 에피소드를 선택하면 해당 인던의 선행 조건이 바로 열립니다.</small></label>`:''}
 <small class=storageHint>※ 캐릭터 기록은 먼저 이 브라우저에 저장됩니다. 기기를 바꾸거나 브라우저 데이터를 지우기 전에 설정에서 Google 동기화 또는 JSON 백업을 이용해 주세요.</small>
 <button class=cta>저장</button></form>`)
 $('#charForm').onsubmit=e=>{
  e.preventDefault()
  let f=e.target.elements,name=f.n.value.trim(),job=f.j.value.trim(),lv=+f.l.value,epVal=f.ep?.value||''
  if(!name||!job||S.chars.some((v,k)=>k!==i&&v.name===name))return alert('이름과 직업을 확인하세요. 같은 이름은 사용할 수 없어요.')
  if(i<0){
   let y=mk(name,lv,job)
   if(src){
    let {ids,hidden,custom,budget,times,prefs}=JSON.parse(JSON.stringify(src))
    for(let v of Object.values(prefs||{}))delete v.lock
    Object.assign(y,{ids,hidden,custom,budget,times,prefs,personal:true})
   }
   S.i=S.chars.push(y)-1
  }else{
   if(x.name==='모험가'&&x.lv===1&&!x.log.length&&!x.ids.length)x.personal=false
   Object.assign(x,{name,job,lv})
  }
  c=S.chars[S.i]
  if(epVal){
   c.progress??={}
   const mainEps=epList.filter(e=>!e.startsWith('CH'))
   const idx=mainEps.indexOf(epVal)
   if(idx>=0)mainEps.slice(0,idx+1).forEach(e=>c.progress['E'+e]=true)
  }
  prepare();save();go(isFirst?0:1)
 }
}
function moreMenu(){modal('더보기','<div class=tools><button onclick="go(1)">캐릭터 관리</button><button onclick="go(5)">완료 기록</button><button onclick="go(6)">설정 · 백업</button><button onclick="go(7)">잡템 판별</button></div>')}
let catalogSort='fit'
function catalog(h,opts){return `<section><h2>${h}</h2>${page===4?'<div class=tools><button class=cta onclick="scan()">스크린샷 분석</button><button onclick="episodes()">에피소드</button></div>':''}<div class=bar><input class=grow id=find placeholder="이름, NPC, 키워드" oninput="filter()"><select id=kind onchange="filter()">${opts.map(o=>'<option>'+esc(o)+'</option>').join('')}</select><select id=sortMode aria-label="정렬 기준" onchange="catalogSort=this.value;filter()"><option value="fit" ${catalogSort==='fit'?'selected':''}>${page===3?'내 레벨·숙제 맞춤':'내 레벨·진행 맞춤'}</option><option value="all" ${catalogSort==='all'?'selected':''}>${page===3?'레벨 오름차순 (전체)':'에피소드 순 (전체)'}</option></select></div><p id=count></p><div class=list id=result></div></section>`}
function dungeons(){return catalog('던전 · 보상 도감',['전체','내부 공략','레벨 충족','숙제 등록','매일 04시','3일','7일'])}
function questPage(){return catalog('퀘스트 · 이어하기',['전체','행동 안내','공략 좌표','시작 위치','관련 글','단계 미등록','내 기록','진행중','중단','완료','메인','서브','일일','일일 후보','반복',...E.map(e=>e[0]).filter(ep=>ep&&ep!=='null')])}
const norm=v=>String(v).toLowerCase().replace(/\s/g,''),index=D.map((d,i)=>norm([...d,...(R.find(x=>x[0]===d[9])||[]),...I.filter(x=>x[0]===d[9]).flat()].join(' ')))
function matches(s){return [D.filter((d,i)=>index[i].includes(norm(s))||norm(moreText[d[9]]||'').includes(norm(s))),Q.filter(q=>norm(q.join(' ')+' '+(moreText[q[0]]||'')).includes(norm(s))).sort((a,b)=>Number(norm(b[3])===norm(s))-Number(norm(a[3])===norm(s)))]}
function listing(ds,qs){return ds.map(d=>`<div class=row><button class="plain grow" onclick="detail('${d[9]}')">${c.ids.includes(d[9])?'<span class="badge on">내 숙제</span> ':''}${esc(d[0])}</button><small>${d[1]==null?'레벨 확인 중':'Lv.'+d[1]} · ${esc(d[4]==='미확인'?'주기 확인 필요':d[4])}</small><span class=tag>${block(d[9])||'상세'}</span></div>`).join('')+qs.map(q=>{const tr=questTrust(q);return `<div class=row><button class="plain grow" onclick="quest('${q[0]}')">${esc(q[3])} <small>${esc(cleanNote(q[10]))}</small></button><small>${esc(cleanEp(q[1]))} · ${esc(q[2])} · ${typeof questCoverage==='function'?questCoverage(q):q[0]} · <span class="trust ${tr==='검증됨'?'ok':'chk'}">${tr}</span></small><b>${esc(c.notes[q[0]]?.status)}</b></div>`}).join('')}
const ch2Rank=q=>Number(q[10]?.match(/CH2 메인 순서 후보 (\d+)/)?.[1]||999)
const epOrderMap=new Map(E.map((e,idx)=>[e[0],idx]))
function targetEpIdx(lv){
 if(lv>=230)return epOrderMap.get('21')??39
 if(lv>=200)return epOrderMap.get('20')??38
 if(lv>=180)return epOrderMap.get('19')??37
 if(lv>=160)return epOrderMap.get('18')??36
 if(lv>=130)return epOrderMap.get('17.1')??34
 if(lv>=100)return epOrderMap.get('15.1')??30
 return 0
}
function filter(){
 if(page===4&&questView)return
 let k=$('#kind').value,[ds,qs]=matches($('#find').value),qText=$('#find').value.trim()
 if(page===3){
  qs=[]
  ds=ds.filter(d=>k==='전체'||k==='내부 공략'&&rowsBy('DungeonStep',d[9]).length||k===rule(d[9])||k==='7일'&&group(d[9])==='주간'||k==='레벨 충족'&&d[1]!=null&&d[1]<=c.lv&&d[4]!=='제거 공지'||k==='숙제 등록'&&c.ids.includes(d[9]))
  if(catalogSort==='fit'&&!qText){
   const score=d=>{
    const reg=c.ids.includes(d[9])?0:1
    const ok=d[1]!=null&&d[1]<=c.lv&&d[4]!=='제거 공지'?0:1
    const dist=d[1]==null?9999:d[1]<=c.lv?(c.lv-d[1]):(500+(d[1]-c.lv))
    return reg*100000+ok*10000+dist
   }
   ds.sort((a,b)=>score(a)-score(b))
  }else if(catalogSort==='all'&&!qText){
   ds.sort((a,b)=>(a[1]??999)-(b[1]??999))
  }
 }else{
  ds=[]
  qs=qs.filter(q=>k==='전체'||q[1]===k||q[2]===k||typeof questCoverage==='function'&&questCoverage(q)===k||k==='내 기록'&&c.notes[q[0]]||c.notes[q[0]]?.status===k)
  if(k==='CH2'){
   qs.sort((a,b)=>ch2Rank(a)-ch2Rank(b)||a[0].localeCompare(b[0]))
  }else if(catalogSort==='fit'&&!qText&&k==='전체'){
   const target=targetEpIdx(c.lv)
   const qScore=q=>{
    const st=c.notes[q[0]]?.status
    const active=st==='진행중'?0:st==='중단'?1:st?2:3
    const idx=epOrderMap.get(q[1])
    const dist=idx==null?999:Math.abs(idx-target)+(idx>target?2:0)
    const hasGuide=questCoverage(q)==='행동 안내'?0:1
    return active*10000+dist*10+hasGuide
   }
   qs.sort((a,b)=>qScore(a)-qScore(b))
  }
 }
 $('#count').textContent=(ds.length+qs.length)+'건 '+(page===3?'· 레벨 외 선행 조건 확인 필요':'· 단계와 묶음 포함')
 $('#result').innerHTML=listing(ds,qs)
}
function lookup(s){
 if(lootExact(s)){lootTerm=s;go(7);return}
 const a=matches(s)
 modal('꾸꾸 검색 · '+esc(s),'<button id="searchLoot">잡템 판별에서 검색</button>'+listing(...a))
 $('#searchLoot').onclick=()=>{lootTerm=s;go(7)}
}
let questView=null
function quest(id,hint){
 if(!Object.hasOwn(quests,id))return
 const list=questView?questView.list:(page===4?[$('#find').value,$('#kind').value]:null)
 questView={id,hint,list}
 page=4;dlg.close();render();scrollTo(0,0)
}
function questList(){
 const list=questView?.list
 go(4)
 if(list){$('#find').value=list[0];$('#kind').value=list[1];filter()}
}
function showQuest(){
 const {id,hint}=questView,q=quests[id],e=E.find(x=>x[0]===q[1])||[],m=c.notes[id]||{},curStatus=m.status||'시작 전'
 main.innerHTML=`<div class=qpage>
 <div class=qheading><div><small>퀘스트 › ${esc(cleanEp(q[1]))}${e[1]&&e[1]!=='null'?' › '+esc(e[1]):''}</small>
 <h1>${esc(q[3])} <small id=qstatus>${esc(curStatus)}</small></h1></div>
 <div class=tools><button onclick="scan()">📷 스크린샷 분석</button><button onclick="questList()">목록으로</button></div></div>
 <div id=directions></div>
 <form id=noteform><b>진행 메모</b>
 <select name=st aria-label="진행 상태">${['시작 전','진행중','중단','완료'].map(x=>'<option '+(x===curStatus?'selected':'')+'>'+x+'</option>').join('')}</select>
 <textarea rows=2 name=note aria-label="진행 메모" placeholder="다음 NPC, 좌표, 필요한 재료를 적어 두세요">${esc(m.note)}</textarea>
 <button class=cta>진행 저장</button></form>
 <div class=tools>${q[2]!=='구자료'?'<button id=qtask>＋ 숙제로 등록</button>':''}${db[q[9]]?'<button id=qdungeon>연결 던전</button>':''}${link(q[11],'원문')}</div>
 <details class=qmore><summary>보상 · 조사 자료 · 에피소드 시작 정보</summary>
 <p>${esc(q[2])} · ${esc(id)} · ${esc(cleanNote(q[10]))}</p>${questExtras(id)}
 <p>${esc(e.slice(2,6).filter(Boolean).join(' · ')||'미등록')}<br><small>에피소드 시작 위치는 현재 단계의 NPC와 다를 수 있습니다.</small></p></details></div>`
 const form=$('#noteform')
 if(q[2]!=='구자료')$('#qtask').onclick=()=>addTask(id)
 if(db[q[9]])$('#qdungeon').onclick=()=>detail(q[9])
 form.onsubmit=ev=>{ev.preventDefault();saveQuest(id)}
 routePanel(id,hint);showPoints(id)
}
function saveQuest(id){
 const f=$('#noteform'),step=Number(f.dataset.step),status=f.elements.st.value,noteVal=f.elements.note.value
 delete c.notes[id]
 if(status!=='시작 전'||noteVal.trim()){
  const finalStatus=status==='시작 전'?'진행중':status
  c.notes[id]={status:finalStatus,note:noteVal,...(Number.isInteger(step)&&step>=0?{step}:{})}
  f.elements.st.value=finalStatus
  $('#qstatus').textContent=finalStatus
 }else{
  $('#qstatus').textContent='시작 전'
 }
 questView.hint=null
 save();msg('진행 기록 저장 완료')
}
function historyPage(){return '<section><h2>숙제 완료 기록</h2>'+ (c.log.map(l=>'<div class=row><b class=grow>'+esc(l.n)+'</b>'+fmt(l.t)+'</div>').join('')||'아직 완료한 숙제가 없어.')+'</section>'}
function lastBackupInfo(){
 const raw=localStorage.getItem(key+':lastBackup'),ts=raw?Number(raw):0
 if(!ts||!Number.isFinite(ts))return {text:'마지막 백업: 없음',remind:true}
 const days=Math.floor((now()-ts)/day)
 return {text:'마지막 백업: '+fmt(ts)+(days>0?` (${days}일 전)`:' (오늘)'),remind:days>=7}
}
function settings(){
 const bk=lastBackupInfo()
 return `<section><h2>설정 · ROLog 2.1</h2><p>${ROFeed.date} · 공략·외부 자료 기준 (서버별 차이 가능)</p>${installation()}<div id="cloudPanel"></div><button class=cta onclick="openData()">통합 자료실</button><p>퀘스트 ${Q.length}건 중 행동 안내 ${Q.filter(q=>questCoverage(q)==='행동 안내').length}건(부분 포함) · 인던 ${D.length}건 중 내부 공략 ${new Set(roDB.DungeonStep.map(x=>x.dungeon_id)).size}건</p><p><button onclick="manage()">숙제 관리</button><button onclick="go(2)">주기별 숙제</button></p><div class="backupBox ${bk.remind?'remind':''}"><p><b>로컬 백업</b> · ${esc(bk.text)}</p><small>${bk.remind?'브라우저 데이터를 지우면 로컬 기록이 사라질 수 있어요. 주기적으로 전체 백업을 저장해 두세요.':'클라우드 연결 전에는 이 브라우저에만 저장됩니다. 로그아웃 후에도 기기 기록은 유지됩니다.'}</small></div><button class=cta onclick="backup()">전체 백업 저장</button><h3>백업 복원</h3><input type=file accept=".json" onchange="restore(this.files[0])"><p>일일 기준은 한국 시각 04시입니다. 예상 시간과 기본 숙제는 편집용 예시입니다. 꾸꾸 검색은 내장 DB에서 찾습니다.</p></section>`
}
function backup(){try{localStorage.setItem(key+':lastBackup',String(now()))}catch{}let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...S,removed:undefined})],{type:'application/json'}));a.download='ROLog-'+now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);if(page===6)render()}
function readRecord(raw){
 const a=JSON.parse(raw)
 if(!Number.isInteger(a.i)||!a.chars?.every(x=>typeof x.name==='string'&&typeof x.job==='string'&&Array.isArray(x.ids)&&x.custom&&typeof x.custom==='object'))throw Error()
 if(!Array.isArray(a.chars)||!a.chars.every(x=>x.progress==null||typeof x.progress==='object'&&!Array.isArray(x.progress)&&Object.values(x.progress).every(v=>typeof v==='boolean'))||!a.chars.every(x=>[...(x.hidden||[]),...Object.keys(x.prefs||{})].every(k=>Object.hasOwn(db,k)||/^T\d+$/.test(k)&&Array.isArray(x.custom[k])&&options.includes(x.custom[k][4])))||!a.chars?.[a.i]||!a.chars.every(x=>Number.isInteger(x.lv)&&Number.isInteger(x.budget)&&Array.isArray(x.log)&&x.log.every(l=>Number.isFinite(l.t)&&(l.end==null||Number.isFinite(l.end)))&&Object.keys(x.notes).every(k=>Object.hasOwn(quests,k))&&x.ids.every(k=>Object.hasOwn(db,k)||/^T\d+$/.test(k)&&Array.isArray(x.custom[k])&&options.includes(x.custom[k][4]))&&Object.values(x.times||{}).every(Number.isInteger)))throw Error();delete a.removed;
 migrateEP171(a);migrateRound14(a)
 return a
}
async function restore(f){
 if(!f)return
 try{
  const a=readRecord(await f.text())
  if(confirm('현재 전체 기록을 이 백업으로 교체할까? 연결된 클라우드에도 반영됩니다.')){S=a;save();go(0)}
 }catch{msg('백업 형식을 확인해 줘')}
}
function art(x,y,w,h,cls=''){
 return `<svg aria-hidden="true" class="sprite ${cls}" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="none"><image href="${S.dark?'night':'day'}.webp" width="1585" height="992"/></svg>`
}
function themeLabel(){return S.dark?'🌙 다크':'☀️ 라이트'}
function render(){
 c=S.chars[S.i];prepare()
 $('#hero').innerHTML=`<div class=skyline>${art(335,0,1250,120)}${art(991,119,594,73,'shore')}</div>
 <img src=logo.webp alt=ROLog><div class=identity>${art(54,111,128,115,'avatar')}<strong>${esc(c.name)}</strong><b>Lv.${c.lv}</b>${art(508,146,45,42,'sigil')}<span>${esc(c.job)}</span><i></i>${art(762,146,55,42,'sigil')}<span>바포메트</span><em aria-hidden=true>▾</em><select id=profile aria-label="캐릭터 선택"></select></div><button id=theme aria-label="테마 전환" aria-pressed="${S.dark}"></button>`
 baseRender();updateStatus();ROCloud.paint()
 $('#profile').onchange=changeProfile
 $('#theme').onclick=()=>{S.dark=!S.dark;save();if(questView){document.body.className=S.dark?'dark':'';$('#theme').textContent=themeLabel();$('#theme').setAttribute('aria-pressed',S.dark)}else render()}
 $('#theme').textContent=themeLabel()
 document.querySelectorAll('#menu button').forEach(b=>{const i=Number(b.dataset.page);b.innerHTML=(i===7?'<span class=navicon aria-hidden=true>🎒</span>':art(17,[251,337,421,506,590,675,759][i],65,64,'navicon'))+'<span>'+(i===2?'<span class=navLong>오늘의 </span>숙제':names[i].split(' ').slice(1).join(' '))+'</span>'})
 $('#menu').insertAdjacentHTML('beforeend','<button id="mobileMore" class="'+([1,5,6].includes(page)?'sel':'')+'" onclick="moreMenu()">'+art(17,759,65,64,'navicon')+'<span>더보기</span></button>')
}
if(typeof addEventListener==='function'){
 addEventListener('scroll',()=>{if(document.body?.classList)document.body.classList.toggle('compact-hero',(window.scrollY||0)>48)},{passive:true})
}
function openCycle(g){
 tab=g;offset=0;page=2;dlg.close();render();scrollTo(0,0)
}
function cycleSummary(){
 const cards=['일일','3일','주간'].map(g=>{
  const ids=c.ids.filter(id=>group(id)===g)
  const done=ids.filter(id=>block(id)==='완료').length
  const ready=ids.filter(id=>!block(id)).length
  const pend=ids.filter(id=>block(id).startsWith('🔒')).length
  const openTotal=done+ready
  const denom=pend>0?openTotal:ids.length
  return `<button onclick="openCycle('${g}')"><span>${g} <small>가능 ${ready}${pend?' · 선행 '+pend:''}</small></span><strong>${done}<small> / ${denom}</small></strong><progress aria-label="${g} 완료" value="${done}" max="${denom||1}"></progress></button>`
 }).join('')
 const r=route(),duration=r.reduce((n,id)=>n+mins(id),0)
 return `<div class=cycles>${cards}<button class=journey onclick="course()"><span>추천 코스 ›</span><strong>${duration}<small>분</small></strong><small>${r.length}개 · 목표 ${c.budget}분</small></button></div>`
}
function recentQuests(){
 const ids=Object.keys(c.notes).reverse().filter(id=>Object.hasOwn(quests,id)&&c.notes[id].status!=='완료')
 return `<section class=journal><div class=bar><h2 class=grow>퀘스트 이어하기</h2><button onclick="go(4);$('#kind').value='내 기록';filter()">내 기록 ›</button></div>
 ${ids.slice(0,3).map(id=>{
  const q=quests[id],m=c.notes[id],step=Number.isInteger(m.step)&&m.step>=0?m.step:null
  const action=step==null?'':rowsBy('Research',id)[step]?.action
  return `<button class=entry onclick="quest('${id}')"><small>${esc(cleanEp(q[1]))} · ${esc(m.status)}${step==null?'':' · '+(step+1)+'단계'}</small><b>${esc(q[3])}</b>${action?'<span>'+esc(action)+'</span>':''}${m.note?'<span>메모 · '+esc(m.note)+'</span>':''}</button>`
 }).join('')||'<p>퀘스트에서 단계를 이동하거나 "여기서 이어하기"를 누르면 바로 표시됩니다.</p>'}
 <div class=quick><button onclick="go(4)">퀘스트 찾기</button><button class=cta onclick="scan()">스크린샷 분석</button></div></section>`
}
function home(){
 const fresh=c.name==='모험가'&&c.lv===1&&S.chars.length===1
 return `<div class=command><div><small>ROLog 2.1 · 바포메트</small><h1>${esc(c.name)}의 모험 일지</h1></div>
 <form onsubmit="event.preventDefault();lookup(this.term.value.trim())"><input name=term required pattern=".*\\S.*" aria-label="통합 검색" placeholder="던전 · 퀘스트 · 잡템 검색"><button>검색</button></form></div>
 ${fresh?'<section class=welcome><div><b>내 캐릭터로 시작하기</b><br><small>캐릭터와 완료한 에피소드를 등록하면 내 레벨에 맞는 숙제가 자동으로 정리돼요.</small></div><div class=tools><button class=cta onclick="edit(0)">캐릭터 설정</button><button onclick="go(6)">설치 · 백업 복원</button></div></section>':''}
 ${cycleSummary()}
 <div class=desk><div>${board()}</div><div>${recentQuests()}
 <section class=sidekick>${art(1116,721,160,219,'guideDog')}<div><strong>꾸꾸의 바로가기</strong><div class=quick><button onclick="go(7)">잡템 판별</button><button onclick="go(6)">저장 · 동기화</button></div></div></section></div></div>${calendar()}`
}
const weekDays='일월화수목금토', options=[daily,'3일','7일',...[...weekDays].map(d=>'매주 '+d+' 04시'),'1시간','3시간','12시간','24시간','반복 불가'], groups=['전체','가능','추천','일일','3일','주간','기타','즐겨찾기']
let tab='전체',offset=0,showMoreTabs=false
const pref=id=>c.prefs[id]||{},rule=id=>options.includes(pref(id).p)?pref(id).p:period(id)
function group(id){let p=rule(id);return p==='7일'||p.startsWith('매주')?'주간':p==='3일'?'3일':[daily,'1일','24시간'].includes(p)?'일일':'기타'}
function nextReset(t,p){
 if(p==='반복 불가')return Infinity
 if(p.startsWith('매주'))return epoch(t)+day*((weekDays.indexOf(p[3])-new Date(epoch(t)+32400000).getUTCDay()+7)%7||7)
 if(p==='3일'||p==='7일')return t+parseInt(p)*day
 if(/^\d+시간$/.test(p))return t+parseInt(p)*3600000
 if(p==='금요일 한정'||p==='토·일 한정'){let a=epoch(t)+day;while(!openDay(p,a))a+=day;return a}
 return epoch(t)+day
}
function openDay(p,t){let n=new Date(epoch(t)+32400000).getUTCDay();return p==='금요일 한정'?n===5:p==='토·일 한정'?[0,6].includes(n):true}
function until(id){let x=last(id);return x?x.end??nextReset(x.t,rule(id)):0}
const needs=id=>db[id]&&!/^없음/.test(db[id][10]||'')
// Each row contains the episode group, evidence and all required conditions.
// EP flags only stand in for known main quests. They do not mutate quest notes.
db.MD066[10]='일반 · 죽지 않는 자 완료 및 하이네 입장 확인. 최상급은 EP21 진행과 파티장 Lv.250 이상 별도 확인'
db.MD041[10]='EP15.1 판타스마고리카로 완료'
db.MD064[10]='이질적인 마력조사 수락 상태 · 이전 클리어만으로 자동 해제하지 않음'
const gates={
 MD020:['16.1','인벤','E16.1'],
 MD021:['16.2','공식','MD021'],
 MD022:['16.2','공식','MD021'],
 MD027:['17.1','공식','Q0314'],
 MD028:['17.1','공식 · 명칭 대조 필요','pure'],
 MD033:['17.2','인벤','radar'],
 MD034:['17.2','공식 · 인벤','Q0335'],
 MD035:['17.2','인벤','Q0327'],
 MD036:['17.2','인벤','Q0327'],
 MD037:['17.2','인벤','Q0327','cure'],
 MD041:['15.1','공식','Q0242'],
 MD046:['15.1','미확인','trace'],
 MD047:['기타','인벤','MD002'],
 MD048:['14.3','인벤','fire'],
 MD049:['14.3','공식 · 인벤','MD048'],
 MD050:['14.3','인벤','MD048','MD049'],
 MD051:['18','인벤','Q0349'],
 MD052:['18','인벤','Q0348'],
 MD056:['19','인벤','nest'],
 MD057:['19','인벤','nest'],
 MD058:['CH1','인벤','Q0429','Q0430'],
 MD061:['19·20','인벤','Q0379','Q0405'],
 MD062:['20','인벤','Q0404'],
 MD064:['CH2','인벤','mana'],
 MD065:['21','인벤 · 진행 단계 미확인','walter'],
 MD066:['21','인벤 · 난이도별 확인','Q0404','finalAccess'],
 MD070:['기타','공식','MD067','garden']
}
const epList=['14.3','15.1','15.2','16.1','16.2','17.1','17.2','18','19','20','21','CH1','CH2']
const mainFlags=['Q0242','Q0314','Q0327','Q0335','Q0348','Q0349','Q0404']
const extraLabels={pure:'순수한 사실 완료 · 코르 반복 입장',radar:'엘류미나 레이더 획득',cure:'중독 퀘스트 해독제 완성',trace:'흔적을 찾아서 완료 및 마지막 방 입장 확인',fire:'불타는 땅 · 화염분지 진입',nest:'혼란한 뱀의 둥지 완료',mana:'이질적인 마력조사 수락 상태',walter:'멈춰버린 영웅의 시대 · 구 발터 호 입장 확인',finalAccess:'EP21 하이네를 통한 일반 입장 확인',garden:'시간의 정원 출입 명부 등록'}
const reqKeys=id=>gates[id]?.slice(2)||[]
const epName=e=>(e.startsWith('CH')?'':'EP ')+e+' · '+E.find(r=>r[0]===e)[1]
const gateLabel=k=>extraLabels[k]||(db[k]?db[k][0]+' 최초 클리어':quests[k]?quests[k][3]+(k==='Q0430'?' 진행 또는 완료':' 완료'):epName(k.slice(1)))
function evidence(k,x){
 if(db[k]&&x.log.some(l=>l.id===k&&!l.timerOnly))return '클리어 기록'
 if(quests[k]){
  const status=x.notes[k]?.status
  if(status==='완료'||k==='Q0430'&&status==='진행중')return '퀘스트 기록'
  if(mainFlags.includes(k)&&x.progress?.['E'+quests[k][1]]===true)return 'EP '+quests[k][1]
 }
 return x.progress?.[k]===true?'직접 확인':''
}
function missing(id,x=c){return reqKeys(id).filter(k=>!evidence(k,x))}
function autoLocked(id,x=c){
 if(!needs(id))return false
 if(id!=='MD064'&&x.log.some(l=>l.id===id&&!l.timerOnly))return false
 return !gates[id]||missing(id,x).length>0
}
function locked(id){return pref(id).lock??autoLocked(id)}
function why(id,x=c){
 if(x.prefs?.[id]?.lock!=null)return x.prefs[id].lock?'직접 미충족 · 자동 판단으로 변경 가능':'직접 충족'
 if(!autoLocked(id,x))return id!=='MD064'&&x.log.some(l=>l.id===id&&!l.timerOnly)?'클리어 기록 확인':'자동 충족'
 return gates[id]?missing(id,x).map(gateLabel).join(' + '):get(id)[10]
}
function episodes(i=S.i,start='main'){
 const x=S.chars[i],draft={...x.progress},preview={...x,progress:draft}
 const keys=[...new Set(Object.keys(gates).flatMap(reqKeys))].filter(k=>!k.startsWith('E'))
 const main=epList.map(e=>'E'+e)
 const related=k=>Object.keys(gates).filter(id=>reqKeys(id).includes(k)||k.startsWith('E')&&reqKeys(id).some(q=>mainFlags.includes(q)&&quests[q][1]===k.slice(1)))
 const autoCount=who=>x.ids.filter(id=>needs(id)&&!(x.prefs?.[id]?.lock??autoLocked(id,who))).length
 modal('에피소드 · '+x.name,`<div class=epPanel>
 <div class=tools><button id=mainTab>메인 완료</button><button id=extraTab>추가 조건</button></div>
 <div id=bulkEp><div class=bar><select aria-label="일괄 완료 범위" class=grow id=through>${epList.filter(e=>!e.startsWith('CH')).map(e=>'<option>EP '+e+'</option>').join('')}</select><button id=fillEp>여기까지 체크</button></div>
 <small>메인만 체크해요. 표시된 인던의 선행 조건에 반영하며 기존 퀘스트 기록과 수동 설정은 유지해요.</small></div>
 <small id=extraHint>메인으로 충족된 항목은 따로 체크할 필요가 없어요. 직접 체크한 조건은 메인 체크를 해제해도 유지돼요.</small>
 <div class=picklist id=epRows></div><small id=epResult aria-live=polite></small>
 <button id=saveEp class=cta>변경 저장</button></div>`)
 let mode=start
 function count(){
  $('#epResult').textContent='메인 '+main.filter(k=>draft[k]===true).length+'/'+main.length+' · 내 숙제 선행 충족 '+autoCount(x)+' → '+autoCount(preview)+'개'
 }
 function draw(){
  const m=mode==='main'
  $('#bulkEp').hidden=!m;$('#extraHint').hidden=m
  $('#mainTab').setAttribute('aria-pressed',m);$('#extraTab').setAttribute('aria-pressed',!m)
  $('#epRows').innerHTML=(m?main:keys).map(k=>{
   const via=evidence(k,{...x,progress:{}})
   const epVia=mainFlags.includes(k)&&draft['E'+quests[k][1]]===true?'EP '+quests[k][1]+'로 충족 · ':''
   const ids=related(k)
   return `<label><input type=checkbox value="${k}" ${via||draft[k]===true?'checked':''} ${via?'disabled':''}><span>${esc(gateLabel(k))}<small>${via?via+' · ':epVia}${ids.map(id=>db[id][0]).join(', ')||'진행 기록만 저장 · 추가 조건 별도 확인'}</small></span></label>`
  }).join('')
  $('#epRows').scrollTop=0;count()
 }
 $('#mainTab').onclick=()=>{mode='main';draw()}
 $('#extraTab').onclick=()=>{mode='extra';draw()}
 $('#epRows').onchange=e=>{draft[e.target.value]=e.target.checked;count()}
 $('#fillEp').onclick=()=>{main.slice(0,$('#through').selectedIndex+1).forEach(k=>draft[k]=true);draw()}
 $('#saveEp').onclick=()=>{x.progress=draft;refresh();msg('선행 조건을 다시 계산했어요')}
 draw()
}
function block(id){let d=get(id);return d[4]==='제거 공지'?'제거 공지':id==='MD004'&&c.lv>60?'상한 확인':d[1]==null?'레벨 미확인':d[1]>c.lv?'Lv.'+d[1]:until(id)>now()?'완료':locked(id)?'🔒 선행 확인':!openDay(rule(id),now())?'요일 제한':''}
function record(id,t,end){c.log.unshift({id,t,n:get(id)[0],end});c.log.sort((a,b)=>b.t-a.t)}
function remain(t){let m=Math.ceil((t-now())/60000);return t===Infinity?'완료':m>=1440?Math.floor(m/1440)+'일 '+Math.floor(m%1440/60)+'시간':m>=60?Math.floor(m/60)+'시간 '+m%60+'분':m+'분'}
function matchesTab(id,g){return g==='전체'||(g==='가능'&&!block(id))||(g==='추천'&&!!pickFor(id))||(g==='즐겨찾기'?pref(id).star:group(id)===g)}
function refresh(){let y=$('.missions')?.scrollTop||0;save();dlg.close();render();if($('.missions'))$('.missions').scrollTop=y}
function choose(g){tab=g;render()}
function star(id){c.prefs[id]={...pref(id),star:!pref(id).star};refresh()}
function pin(id){let on=c.ids.includes(id);c.hidden=c.hidden.filter(k=>k!==id);if(on){c.hidden.push(id);c.ids=c.ids.filter(k=>k!==id)}else c.ids.push(id);refresh();msg(on?'숨겼어 · 관리에서 복원 가능':'목록에 추가했어')}
function categoryLabel(id){let p=rule(id);return p==='7일'?'주간·7일':p==='1일'||p===daily?'일일':p==='목 04시 ↔ 3일'?'주기 확인':p}
const pickLabel={wing:'핵심',cup:'제니',book:'경험치',gem:'희귀',skull:'파티',lock:'선행',done:'완료'}
function loot(k){
 const frames={wing:[372,334,92,63],cup:[369,670,97,61],book:[372,603,92,61],gem:[373,468,92,61],skull:[373,400,92,63],done:[290,249,60,65]}
 if(k==='lock')return '<svg class="loot lock" aria-hidden="true" viewBox="0 0 20 20" shape-rendering="crispEdges"><path fill="#231331" d="M5 9V4H7V2H13V4H15V9H18V18H16V19H4V18H2V9Z"/><path fill="#e6dafa" d="M7 9V4H13V9H11V6H9V9Z"/><path fill="#ce6626" d="M4 10H16V17H4Z"/><path fill="#ffcf53" d="M4 10H15V15H4Z"/><path fill="#fff6b9" d="M4 10H15V11H6V14H4Z"/><path fill="#391b37" d="M8 12H12V14H11V16H9V14H8Z"/></svg>'
 return art(...frames[k],'loot '+k)
}
const farmPicks={
 MD061:['핵심 파밍','달팽이 · EP20 진행 후 골드 다이아와 장비 인챈트 재료를 노리는 코스',7104,'wing'],
 MD034:['빠른 파밍','스위티 · 짧은 일일 파밍 코스. 처치 후 의뢰 완료까지 확인하세요.',7104,'wing'],
 MD035:['빠른 파밍','야옹이 · 스위티와 함께 도는 바르문트 코스',7104,'wing'],
 MD027:['코르 파밍','오스 2차 수색과 코르 메모리얼을 연달아 진행하고 물 주기 의뢰도 확인하세요.',7104,'wing'],
 MD028:['코르 파밍','코르 지역 일일 의뢰와 다이아 드롭을 함께 노리는 코스',7104,'wing'],
 MD047:['파티 파밍','상고 · 오염된 마력을 노리는 3일 파티 코스. 파티 구성에 따라 효율이 달라요.',7104,'skull'],
 MD059:['경험치','제한 시간 동안 사냥과 보고를 반복하는 육성 코스. 최소 레벨 자료가 달라 215부터 추천합니다.',6649,'book'],
 MD054:['제니 파밍','생던 EDDA · 무기상자와 퓨어 다이아 드롭 후보',7104,'cup'],
 MD039:['제니 파밍','고성 EDDA · 퓨어 다이아와 유물 파밍. 난이도를 확인하세요.',7104,'cup'],
 MD042:['제니 파밍','장던 · 피묻은 코인과 셀린느 장비를 노리는 코스. 여유가 있을 때 추천합니다.',7104,'cup'],
 MD036:['제니 파밍','레드페퍼 · 일반 난이도 기준. 상급은 추가 기믹에 유의하세요.',7104,'cup'],
 MD063:['희귀 보상','회한의 유물과 사크라이 카드 등을 노리는 확률형 파밍',6649,'gem'],
 MD002:['제니 파밍','일고 · 유물과 다이아 드롭 후보',6953,'cup'],
 MD016:['경험치','초반 경험치 획득용. 130레벨 미만만 추천 표시',6649,'book']
}
const extras=[
 ['코르 · 콩밭에 물 주기',/콩밭|농장의일손|코르.*물주기/],
 ['환상총서 · 생던밥',/생던밥|생체.*밥/],
 ['환상총서 · 관상용 식물',/관상용식물|식물재배/]
]
function extraId(n){return Object.keys(c.custom).find(i=>extras[n][1].test(String(get(i)[0]).replace(/\s/g,'')))}
function addExtra(n){
 let id=extraId(n)
 if(!id){
  id='T'+now()
  c.custom[id]=[extras[n][0],1,null,null,daily]
  c.prefs[id]={type:'일일 퀘스트'}
 }
 if(!c.ids.includes(id))c.ids.push(id)
 c.hidden=c.hidden.filter(i=>i!==id);tab='추천';refresh()
}
function pickFor(id){
 if(id==='MD016'&&c.lv>=130||id==='MD059'&&c.lv<215)return null
 if(farmPicks[id])return farmPicks[id]
 if(c.custom[id]&&extras.some(e=>e[1].test(String(get(id)[0]).replace(/\s/g,''))))return ['추가 파밍','선택 등록한 일일 의뢰입니다. 주기와 진행 가능 여부를 확인하세요.',7104,'cup']
}
function missionRow(id){
 let d=get(id),b=block(id),ok=b==='완료',pick=pickFor(id),j=['MD034','MD002','MD028','MD057','MD016','MD014'].indexOf(id)
 return `<div class="mission ${ok?'finished':''}"><input class=check type=checkbox aria-label="${esc(d[0])} 완료" ${ok?'checked':b?'disabled':''} onchange="toggle('${id}')"><button class=star aria-label="즐겨찾기 ${esc(d[0])}" aria-pressed="${!!pref(id).star}" onclick="star('${id}')">${pref(id).star?'★':'☆'}</button>${pick?`<span class="farmIcon" title="추천 · ${pick[0]}" role="img" aria-label="추천 · ${pick[0]}">${loot(ok?"done":pick[3])}</span>`:j<0?art(18,509,62,60,'item'):art(363,335+66.7*j,96,62,'item')}<button class="plain taskname" onclick="detail('${id}')">${esc(d[0])}<small>${pick?'<b class="farmLabel">'+pick[0]+'</b> · ':''}${esc(categoryLabel(id))} ${ok&&until(id)!==Infinity?'· '+remain(until(id))+' 후 ('+fmt(until(id))+')':''}</small></button><button class=tag onclick="detail('${id}')">${ok?remain(until(id))+' 후':b.startsWith('🔒')?loot('lock')+'선행 확인':b||mins(id)+'분'}</button></div>`
}
function board(){
 let ids=c.ids.filter(i=>page===0||matchesTab(i,tab)),done=ids.filter(i=>block(i)==='완료').length
 const order=Object.keys(farmPicks)
 const rank=i=>block(i)==='완료'?5:block(i)?(pickFor(i)?3:4):pickFor(i)?0:pref(i).star?1:2
 ids.sort((a,b)=>rank(a)-rank(b)||(rank(a)===5?until(a)-until(b):pickFor(a)&&pickFor(b)?Number(!!pref(b).star)-Number(!!pref(a).star)||(order.indexOf(a)+1||99)-(order.indexOf(b)+1||99):0))
 const count=ids.length,ready=ids.filter(id=>!block(id)).length,pending=ids.filter(id=>block(id).startsWith('🔒')).length
 const actionable=done+ready,denom=pending>0?actionable:count
 const shouldFold=(page===0||tab==='전체')&&pending>0
 const openIds=shouldFold?ids.filter(id=>!block(id).startsWith('🔒')):ids
 const lockedIds=shouldFold?ids.filter(id=>block(id).startsWith('🔒')):[]
 const shown=page===0?openIds.slice(0,6):openIds
 const primaryTabs=['가능','전체','일일','3일','주간'],extraTabs=['추천','즐겨찾기','기타']
 const tabBtn=g=>`<button aria-pressed="${g===tab}" class="${g==='가능'?'primaryChip':''}" onclick="choose('${g}')">${g} ${c.ids.filter(i=>matchesTab(i,g)).length}</button>`
 const extraActive=extraTabs.includes(tab)||showMoreTabs
 const emptyBox=c.ids.length===0
  ?`<div class=emptyState><p>아직 등록된 숙제가 없어요.</p><button class=cta onclick="chooseTasks()">＋ 숙제 등록하기</button></div>`
  :(shown.length?'':(lockedIds.length?`<div class=emptyState><p>지금 바로 가능한 숙제가 없어요. 아래 선행 조건(${lockedIds.length}개)을 확인해 보세요.</p><button class=cta onclick="episodes()">에피소드 한 번에 체크</button></div>`:(tab==='가능'?'<p>지금 가능한 숙제가 없어요.</p>':'<p>숙제 선택에서 이 주기에 맞는 인던을 추가하세요.</p>')))
 const lockedSection=lockedIds.length?`<details class=lockedFold><summary>🔒 선행 확인 ${lockedIds.length}개 남음 · 에피소드 체크하면 +${lockedIds.length}개 열림</summary><div class=tools><button class=cta onclick="episodes()">에피소드 체크</button><button onclick="unlockList()">선행 직접 설정</button></div>${(page===0?lockedIds.slice(0,6):lockedIds).map(missionRow).join('')}${page===0&&lockedIds.length>6?'<button class=wide onclick="go(2)">선행 확인 항목 전체 보기 ›</button>':''}</details>`:''
 return `<section class="board ${page===0?'summaryBoard':'fullBoard'}"><div class=topline>${art(288,247,61,64,'clip')}<strong>오늘의 숙제</strong><b>${done}/${denom}</b><progress max="${denom||1}" value="${done}"></progress><button class=tag onclick="manage()">⚙ 관리</button></div>
 <div class=pickActions><small>${pending?`가능한 것 중 ${done}/${actionable} 완료 · 가능 ${ready} · 선행 확인 ${pending}개 남음`:`가능 ${ready} · 완료 ${done}`}</small><button onclick="episodes()">에피소드</button><button onclick="chooseTasks()">숙제 선택</button><button onclick="unlockList()">선행 조건</button></div>
 ${page===0?'':`<div class=tabs>${primaryTabs.map(tabBtn).join('')}<button class=moreTabBtn aria-expanded="${extraActive}" onclick="showMoreTabs=!showMoreTabs;render()">${extraActive?'접기 ▴':'더보기 ▾'}</button></div>${extraActive?`<div class="tabs extraTabs">${extraTabs.map(tabBtn).join('')}</div>`:''}`}
 ${page!==0&&tab==='추천'?'<div class="pickLegend">'+Object.keys(pickLabel).map(k=>'<span>'+loot(k)+pickLabel[k]+'</span>').join('')+'</div>':''}<div class=missions>${shown.map(missionRow).join('')}${emptyBox}${lockedSection}</div>${page===0&&count?'<button class=wide onclick="go(2)">숙제 전체 보기 · '+count+'개 ›</button>':''}</section>`
}
function calendar(){
 let start=epoch(now())+offset*7*day,days=Array.from({length:7},(_,i)=>start+i*day),events=c.ids.map(id=>[id,until(id)]).filter(([id,t])=>t>now()&&t>=start&&t<start+7*day).sort((a,b)=>a[1]-b[1])
 const readyNow=offset===0?c.ids.filter(id=>!block(id)).slice(0,5):[]
 return `<section class=calendar><div class=bar><b class=grow>재입장 카운트다운 · 한국 시각</b><button onclick="offset--;render()" ${offset?'':'disabled'}>‹</button><button onclick="offset=0;render()">오늘</button><button onclick="offset++;render()">›</button></div><div class=week>${days.map(t=>{let a=new Date(t+32400000);return '<span>'+weekDays[a.getUTCDay()]+' '+(a.getUTCMonth()+1)+'/'+a.getUTCDate()+'<b>'+events.filter(x=>epoch(x[1])===t).length+'</b></span>'}).join('')}</div>${readyNow.length?`<div class=readyNow><small>✨ 지금 입장 가능</small><div class=readyChips>${readyNow.map(id=>`<button onclick="detail('${id}')">${esc(get(id)[0])}</button>`).join('')}</div></div>`:''}<div class=agenda>${events.map(([id,t])=>{const rem=t-now()<=600000?'곧 입장 가능':remain(t)+' 후';return `<button class="plain wide agendaRow" onclick="detail('${id}')"><span class="countdown ${t-now()<=3600000?'soon':''}">${esc(rem)}</span><span class=grow>${esc(get(id)[0])}</span><small>${fmt(t)}</small></button>`}).join('')||'이 기간에 대기 중인 숙제가 없어요.'}</div><small>완료 기록 기준 · 3일과 7일은 경과 시간 추정 · 일일 기본 04시</small></section>`
}
function taskList(){return board()+calendar()}
function manage(){modal('숙제 관리 · '+c.name,`<p>숙제 선택에서 원하는 인던만 등록해. 별은 즐겨찾기, 항목 이름은 주기·선행·대기 설정이야.</p><div class=bar><button onclick="episodes()">에피소드</button><button onclick="chooseTasks()">숙제 선택</button><button onclick="unlockList()">선행 조건</button><button class=cta onclick="addTask()">＋ 직접 등록</button><button onclick="go(3)">던전</button><button onclick="go(4);$('#kind').value='일일';filter()">일일 퀘스트</button></div><h3>추천 일일 의뢰</h3><small>진행 가능한 의뢰만 추가하세요. 기본 초기화는 04시이며 변경할 수 있어요.</small>${extras.map(([name],n)=>`<button class=wide onclick="addExtra(${n})" ${c.ids.includes(extraId(n))?'disabled':''}>${c.ids.includes(extraId(n))?'등록됨':'＋'} · ${name}</button>`).join('')}<h3>숨긴 숙제</h3>${c.hidden.map(i=>`<button onclick="pin('${i}')">${esc(get(i)[0])} 복원</button>`).join('')||'없음'}<h3>등록 목록</h3>${c.ids.map(i=>`<div class=row><button class="plain grow" onclick="detail('${i}')">${esc(get(i)[0])}</button><button onclick="pin('${i}')">숨기기</button></div>`).join('')}`)}
function opts(p){return options.map(x=>'<option '+(x===p?'selected':'')+'>'+x+'</option>').join('')}
function addTask(qid=''){let q=quests[qid];modal('숙제 등록',`<form id=newtask><select name=type><option>직접 등록</option><option>일일 퀘스트</option><option>주간 퀘스트</option><option>이벤트</option><option>요르스칼프 주간 2종</option></select><input name=title required maxlength=90 placeholder="숙제 이름" value="${esc(q?.[3])}"><select name=cycle>${opts(q?.[2]==='일일'?daily:'')}</select><small>매주 지정 요일은 한국 시각 04시, 3일·7일은 완료 후 72·168시간. 요르스칼프 주간 2종은 금요일 04시 기본값.</small>${link('https://ro.gnjoy.com/news/notice/View.asp?BBSMode=10001&seq=7976','공식 변경 공지')}<button class=cta>등록</button></form>`)
 let f=$('#newtask'),v=f.elements;v.type.selectedIndex=q?.[2]==='일일'?1:0
 v.type.onchange=()=>{let k=v.type.selectedIndex;v.cycle.value=k===4?'매주 금 04시':k===2?'7일':daily;if(k===4)v.title.value='요르스칼프 주간 2종'}
 f.onsubmit=e=>{e.preventDefault();let id='T'+now(),p=v.cycle.value;c.custom[id]=[v.title.value,1,null,null,p,null,null,null,null,null,null,null,null,null,null,null,null,null];c.prefs[id]={p,type:v.type.value,qid};c.ids.push(id);tab=group(id);save();go(2)}}
function prereq(id){
 if(gates[id]){
  const items=reqKeys(id).map(k=>`<p>${evidence(k,c)?'✓ '+evidence(k,c):'○ 확인 필요'} · ${esc(gateLabel(k))} ${quests[k]?'<button onclick="quest(\''+k+'\')">퀘스트 보기</button>':db[k]&&k!==id?'<button onclick="detail(\''+k+'\')">인던 보기</button>':''}</p>`).join('')
  return modal('선행 조건 · '+get(id)[0],`<p>${esc(why(id))}</p>${items}<p>${esc(get(id)[10])}</p><div class=tools><button onclick="episodes()">에피소드</button><button onclick="episodes(S.i,'extra')">추가 조건</button><button onclick="detail('${id}')">인던 설정</button></div>${link(get(id)[14],'입장 자료')} ${link('https://www.inven.co.kr/board/ro/1951/6649','인벤 가이드')}`)
 }

 
 let s=get(id)[10];modal('선행 조건 · '+get(id)[0],'<p>'+esc(s)+'</p>'+link(get(id)[14],'입장 가이드')+'<button onclick="go(4)">퀘스트 도감 열기</button>'+listing([],Q.filter(x=>norm(x[3]).length>3&&norm(s).includes(norm(x[3]))).slice(0,6)))
}
function detail(id){
 let d=get(id),p=rule(id),t=until(id),a=pref(id),q=Object.hasOwn(quests,a.qid)?quests[a.qid]:null,x=last(id)
 if(d[4]==='제거 공지')return modal(d[0],'제거 공지 · 숙제 제외')
 let direct=c.ids.includes(id),can=d[1]!=null&&d[1]<=c.lv&&!(id==='MD004'&&c.lv>60),b=block(id),ok=b==='완료'
 let date=new Date((x?.t||now())+32400000).toISOString().slice(0,16)
 const canToggle=ok||!b
 const statusLine=ok&&t>now()&&isFinite(t)?`완료 · ${remain(t)} 후 재입장 (${fmt(t)})`:b.startsWith('🔒')?'선행 확인 필요':b||'지금 입장 가능'
 modal(d[0],`<div class=detailTop><div class=grow><b>${esc(statusLine)}</b><small>${esc(a.type||'던전')} · ${esc(p==='미확인'?'주기 확인 필요':p)} · 예상 ${mins(id)}분${direct?' · 내 숙제 등록됨':''}</small></div>
 <div class=tools>${canToggle?`<button class="${ok?'':'cta'}" onclick="toggle('${id}');detail('${id}')">${ok?'완료 취소':'✓ 바로 완료'}</button>`:''}<button onclick="pin('${id}');detail('${id}')" ${can||direct?'':'disabled'}>${direct?'숙제에서 숨기기':'＋ 숙제 추가'}</button></div></div>
 ${isCycleUncertain(id)?'<div class=warnBox>⚠ 이 던전은 주기가 확정되지 않았어요. 아래에서 주기를 직접 지정해야 추천 코스·재입장 일정에 정확히 반영됩니다.</div>':''}
 ${dungeonBrief(id)}${pickFor(id)?`<p>${loot(pickFor(id)[3])} <strong>${pickFor(id)[0]}</strong> · ${pickFor(id)[1]} <a target="_blank" rel="noopener noreferrer" href="https://www.inven.co.kr/board/ro/1951/${pickFor(id)[2]}">인벤 공략 ↗</a></p>`:''}
 ${needs(id)?'<p>선행 · '+esc(why(id))+'<br><small>'+esc(gates[id]?.[1]||'자동 연결 확인 중')+' · '+esc(d[10])+'</small></p><button id=pre>선행 조건 보기 ↗</button>':''}
 ${q?`<button onclick="quest('${q[0]}')">퀘스트 기록</button>`:''}
 ${id==='MD069'?'보상은 입장과 별개 · 월요일 초기화, 계정당 주 1회 '+link('https://ro.gnjoy.com/news/devnote/View.asp?category=1&seq=4174299','공식 자료'):''}
 <form id=cycleform>
 <label>선행 조건 <select name=lock><option value=auto>자동 판단</option><option value=yes>미완료</option><option value=no>충족 · 잠금 해제</option></select></label>
 <label>주기 <select name=p><option value="">기본 · ${esc(d[4]==='미확인'?'주기 확인 필요':d[4])}</option>${opts('')}</select></label>
 <small>한국 시각 · 3일/7일은 완료 후 72/168시간 추정. 미확인·충돌·요일 한정은 기타에 표시하고 임시로 04시에 체크 해제. 요일 제한은 별도 적용.</small>
 <label>예상 시간 <input style="width:90px" name=minutes type=number required min=1 max=1440 value=${mins(id)}>분</label>
 <select name=mode><option>기록 유지</option><option>마지막 완료 시각 입력·수정</option><option>남은 시간 입력</option><option>현재 대기 해제</option></select>
 <label hidden>완료 시각 (한국) <input type=datetime-local name=stamp value="${date}"></label>
 <label hidden>남은 시간 <input type=number name=hr min=0 max=8760 value=0 style="width:90px">시간 <input type=number name=mi min=0 max=59 value=0 style="width:70px">분</label>
 <small>남은 시간은 이번 대기에만 적용해. 이후부터 선택한 주기로 계산해.</small>
 <button class=cta>설정 저장</button></form>
`)
 if($('#pre'))$('#pre').onclick=()=>prereq(id)
 let f=$('#cycleform'),v=f.elements
 v.lock.value=a.lock==null?'auto':a.lock?'yes':'no';v.p.value=a.p||''
 v.mode.onchange=()=>{v.stamp.parentElement.hidden=v.mode.selectedIndex!==1;v.hr.parentElement.hidden=v.mode.selectedIndex!==2}
 f.onsubmit=e=>{
 e.preventDefault();let mode=v.mode.selectedIndex,ts=Date.parse(v.stamp.value+':00+09:00'),span=(+v.hr.value*60 + +v.mi.value)*60000
 if(mode===1&&(!Number.isFinite(ts)||ts>now()))return alert('한국 시각으로 현재 이전의 시간을 입력해 줘.')
 if(mode===2&&!(span>0))return alert('남은 시간을 입력해 줘.')
 c.prefs[id]={...a,p:v.p.value,lock:v.lock.value==='auto'?null:v.lock.value==='yes'}
 ;(c.times??={})[id]=+v.minutes.value
 if(mode===1||mode===2){
 let entry={id,timerOnly:mode===2,n:d[0],t:mode===1?ts:now(),end:mode===2?now()+span:undefined}
 if(mode===1&&x&&c.log.filter(l=>l.id===id).slice(1).some(l=>l.t>ts))return alert('기존 이전 회차보다 늦은 시각을 입력해 줘.')
 if(x&&(mode===1||until(id)>now()&&x.timerOnly))c.log.splice(c.log.indexOf(x),1)
 c.log.push(entry);c.log.sort((a,b)=>b.t-a.t)
 }
 if(mode===3&&x)x.end=now()
 if(!mode&&x&&(a.p||"")!==v.p.value&&x.end>now())delete x.end
 refresh();msg('설정 저장 완료')
 }
}

render()
setInterval(()=>{if(!dlg.open&&[0,2].includes(page)&&!document.querySelector('input:focus,select:focus')){let y=$('.missions')?.scrollTop||0;let a=$('.agenda')?.scrollTop||0;if(page===0)$('.cycles').outerHTML=cycleSummary();$('.board').outerHTML=board();$('.calendar').outerHTML=calendar();$('.missions').scrollTop=y;$('.agenda').scrollTop=a}},30000)

function npcMap(cmd,name){
 const m=/^\/navi (\w+) (\d+)\/(\d+)$/.exec(cmd)
 if(!m)return ''
 const [,map,x,y]=m
 return `<section class="npcMap"><div class="bar"><strong>${esc(name)}</strong><code>${map} · ${x} / ${y}</code></div>
 <div class="mapFrame"><img loading="lazy" decoding="async" alt="${map} 위치 지도" referrerpolicy="no-referrer" onload="placeNpc(this,${+x},${+y})" onerror="mapUnavailable(this)" src="https://www.divine-pride.net/img/map/raw/${map}"><i hidden></i></div>
 <small>지도 불러오는 중…</small> <a target="_blank" rel="noopener noreferrer" href="https://www.divine-pride.net/database/map/${map}?x=${x}&amp;y=${y}">Divine Pride ↗</a></section>`
}
function mapUnavailable(img){
 img.parentElement.hidden=true
 img.parentElement.nextElementSibling.textContent='지도를 불러오지 못했어. 이동 명령을 사용해 줘.'
}
function placeNpc(img,x,y){
 const w=img.naturalWidth,h=img.naturalHeight,pin=img.nextElementSibling,label=img.parentElement.nextElementSibling
 if(x>=w||y>=h||w<20||h<20)return mapUnavailable(img)
 pin.style.left=(x+.5)*100/w+'%'
 pin.style.top=(h-y-.5)*100/h+'%'
 pin.hidden=false
 label.textContent='빨간 점은 목표 위치 · 원본 지도 픽셀 기준'
}
