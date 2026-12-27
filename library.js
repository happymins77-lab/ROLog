const rowsBy=(key,id)=>roDB[key].filter(x=>(x.ID||x.quest_id||x.ref_id||x.dungeon_id||x.참조ID)===id)
const moreText={},hold=new Set(roDB.Dungeon.filter(x=>x.주기판정.includes('보류')).map(x=>x.ID))
for(const k of ['Research','NPC','Reward','DungeonStep','Starts','Legacy','Audit','Battle','RewardCheck']){
 for(const x of roDB[k]){
  let id=x.ID||x.quest_id||x.ref_id||x.dungeon_id||x.참조ID
  moreText[id]=(moreText[id]||'')+' '+[x.npc,x.alias,x.map,x.item,x.action,x.대상,x.행동,x.지역,x.검증상태,x.condition,x.detail,x.status,x.공략,x.비고].filter(Boolean).join(' ')
 }
}
function originalGuide(id,table,field){
 const rows=round14DB[table].filter(x=>x[field]===id)
 if(!rows.length||JSON.stringify(rows)===JSON.stringify(rowsBy(table,id)))return ''
 return '<details class=guideBox><summary>14차 원본 안내 · 별도 경로 대조</summary><ol>'+rows.map(x=>'<li>'+esc(x.action)+' <small>'+esc(x.status)+' '+link(x.url,'출처')+'</small></li>').join('')+'</ol></details>'
}
function checkedRewards(id){
 const refs=rowsBy('RewardCheck',id);
 return refs.length?'<details class=guideBox open><summary>보상 대조 · '+refs.length+'건</summary>'+refs.map(x=>'<p><b>'+esc(x.item)+'</b><br>'+esc(x.condition)+'<br><small>'+esc(x.status)+' '+link(x.url,'근거')+'</small></p>').join('')+'</details>':''
}
function questExtras(id){
 return checkedRewards(id)+originalGuide(id,'Research','quest_id')+rowsBy('NPC',id).filter(x=>x.map&&x.x&&x.y).map(x=>'<p class=sourceNote>'+esc(x.npc)+' · '+esc(x.map+' '+x.x+'/'+x.y)+' · '+esc(x.status)+' '+link(x.url,'위치 자료')+'</p>').join('')+
 rowsBy('Issues',id).map(x=>'<p class=sourceNote>'+esc(x.detail)+'</p>').join('')+
 rowsBy('Audit',id).map(x=>'<p class=sourceNote>'+esc(x.검증상태)+' '+link(x.URL,'근거')+'</p>').join('')+
 rowsBy('Cycles',id).map(x=>`<p class=sourceNote>반복 주기 · ${esc(x.cycle)}<br>${esc(x.detail)} · ${esc(x.status)} ${link(x.url,'근거')}</p>`).join('')+
 rowsBy('Links',id).map(x=>`<p class=sourceNote>인던 연결 · ${esc(x.판정)} ${link(x.출처,'근거')}</p>`).join('')
}
function dungeonInfo(id){
 const steps=rowsBy('DungeonStep',id),items=rowsBy('Reward',id),refs=rowsBy('RewardCheck',id)
 let notes=rowsBy('Issues',id).map(x=>x.detail)
 const d=rowsBy('Dungeon',id)[0]
 if(!d)return ''
 if(d.추가근거)notes.push(d.추가근거)
 return originalGuide(id,'DungeonStep','dungeon_id')+rowsBy('Cycles',id).map(x=>'<p class=sourceNote>'+esc(x.cycle+' · '+x.detail+' · '+x.status)+' '+link(x.url,'근거')+'</p>').join('')+(notes.length?'<div class=sourceNote>'+notes.map(esc).join('<br>')+' '+link(d.추가출처,'근거')+'</div>':'')+
 (steps.length?`<section class=guideBox><strong>인던 내부 공략 · ${steps.length}단계</strong><ol>${steps.map(x=>'<li>'+esc(x.action)+'<br><small>'+esc(x.status)+' '+link(x.url,'단계 근거')+'</small></li>').join('')}</ol><small>${esc(steps[0].status)} · ${[...new Set(steps.map(x=>x.url))].map(u=>link(u,'공략 출처')).join(' ')}</small></section>`:'')+
 checkedRewards(id)+(items.length?`<details class=guideBox><summary>아이템 보상 후보 · ${items.length}건</summary><small>드롭 후보와 퀘스트 보상을 구분해 확인하세요.</small>${items.map(x=>'<p><b>'+esc(x.item)+'</b><br>'+[x,...refs.filter(y=>y.item===x.item&&y.url!==x.url)].map(y=>esc(y.condition)+' · '+esc(y.status)+' '+link(y.url,'자료')).join('<br>')+'</p>').join('')}</details>`:'')
}
const titles='인던 연결후보 검토사항 보상후보 아이템 전투정보 기존보상 NPC 조사단계 맵 위치분류 해외지점 기존안내 퀘스트 안내누락 반복주기 인던단계 보상대조 기존시작점 좌표비교 출처 근거확인'.split(' ')
function openData(){
 modal('통합 자료실 · 14차 원본',`<p>2026.12.27 · 국내 공식·국내 공략·해외 참고 구분. 앱의 EP17.1 상세 경로 별도 유지 · 바포메트 미실측</p><div class=bar><select id=tableKey aria-label="자료 종류">${Object.keys(round14DB).map((k,i)=>'<option value="'+k+'">'+titles[i]+' ('+round14DB[k].length+')</option>').join('')}</select><input id=localQuery placeholder="이름·좌표·ID 검색"></div><div id=dataList></div><button id=loadRows>더 보기</button>`)
 const box=$('#dataList'),more=$('#loadRows')
 let matches,n
 function next(){
 box.insertAdjacentHTML('beforeend',matches.slice(n,n+20).map(x=>'<div class=sourceNote>'+Object.entries(x).filter(([k,v])=>v!=null&&v!=='').map(([k,v])=>/^https?:/.test(v)?link(v,esc(k)):'<b>'+esc(k)+'</b> '+esc(v)).join(' · ')+'</div>').join(''));n+=20;more.hidden=n>=matches.length
 }
 function update(){n=0;matches=round14DB[$('#tableKey').value].filter(x=>norm(Object.values(x).join(' ')).includes(norm($('#localQuery').value)));box.textContent=matches.length+'건';next()}
 $('#tableKey').onchange=$('#localQuery').oninput=update;more.onclick=next;update()
}
