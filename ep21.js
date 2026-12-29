// Episode route overlay. Keep feed tables unchanged so the next delta still applies.
const EP21=(()=>{
 const npc=id=>'https://www.divine-pride.net/database/npc/'+id
 const kr='https://www.inven.co.kr/board/ro/1951/5962?my=chuchu&p=6'
 const wiki='https://ratemyragnarok.com/episodes/21/yorscalp/'
 const temple='https://freyawiki.ragnarevival.com/gimli_infiltration_instance_guide'
 const base='https://beta.divine-pride.net/database/npc/71961?itemPage=7&mapPage=2&monsterPage=4&questPage=4'
 const ivan=npc('72370/hidden?itemPage=4&mapPage=1&monsterPage=1&questPage=1')
 const letter=npc('72296/hidden?itemPage=1&mapPage=1&monsterPage=1&questPage=6')
 const repair=npc('72056/hidden?itemPage=1&mapPage=1&monsterPage=1&questPage=8')
 const ids=[],routes={},titles={}
 function add(id,title,summary,items){
  const rows=items.map((a,i)=>{
   const [label,action,pos='',url=wiki]=a
   const [map='',x='',y='']=pos.split(/[ /]/)
   const foreign=url===wiki||url===temple
   return {quest_id:id,콘텐츠명:title,step:String(i+1),npc:label,action,map,x,y,url,status:foreign?'해외 공략 참고 · 국내 서버 차이 가능':url===kr?'국내 진행기':url.includes('gameshot.net')?'그라비티 제공 · 국내 출시 안내':'한국어 퀘스트 DB · 바포메트 미실측',foreign}
  })
  let q=Q.find(t=>t[0]===id)
  if(!q){q=[id,'21','메인',title,'행동 안내',null,null,null,null,null,summary,rows[0].url];Q.push(q)}
  q[10]=summary
  ids.push(id);titles[id]=title;routes[id]=rows
 }
 add('Q21001','얼음성에서 루나포마로','시작 조건 · 슈파파 · 비늘섬',[
 ['얼음성에서 선행 확인','Base Lv.230 이상, EP20 ‘죽지 않는 자’ 완료가 필요해요. 얼음성 안 보클린드에게 선행 상태를 확인하세요. 이미 균열 조사 의뢰가 있다면 슈파파로 이동하세요.','', 'https://m.gameshot.net/common/con_view.php?code=GA660e61dc61143'],
 ['북쪽에서 균열이 감지되었습니다','닐렘의 조사 의뢰를 받은 뒤 얼어붙은 꼬리의 슈파파에게 말을 걸어 비늘섬으로 이동하세요.','jor_tail 233/41',npc('71829/hidden')],
 ['비늘섬에서 냐르 만나기','섬에 도착하면 냐르와 대화하세요. 시간대가 바뀌면 다시 말을 걸고 오른쪽으로 이동해 동료들의 대화를 확인하세요.'],
 ['아이반과 루나포마로','과거의 비늘섬에서 아이반 위그너를 만나 병사의 안내를 받으세요.','jor_crk_p 95/93',base],
 ['루나포마에 저장하기','마을에서 귀환 지점을 저장해 두세요. 영롱한 눈동자 1개와 벨레로피 2개는 미리 챙기면 편하지만 진행 중에도 구할 수 있어요.','',kr]])
 add('Q21002','저항군 게오보르그','트리스 · 용병단 · 중앙 막사',[
 ['말다툼의 내용 들어보기','루나포마에 도착하면 대장과 부대장이 있는 곳으로 다가가 대화가 끝날 때까지 기다리세요.','jor_mbase 56/152',base],
 ['저항군 병사와 대화','말다툼이 끝난 뒤 근처에서 손짓하는 병사와 대화하세요.','jor_mbase 54/155',base],
 ['탄에게 길 안내 받기','탄과 대화해 리하르트 용병단으로 가는 길을 안내받으세요.','jor_mbase 57/150',base],
 ['천막과 중앙 막사 조사','천막에서 대화를 확인하고 안내를 따라 중앙 막사로 가세요. 문이 열리지 않으면 옆방을 확인한 뒤 천막으로 돌아와 서류 더미를 조사하세요.'],
 ['중앙 막사로 복귀','탄과 대화하고 천막 밖 오른쪽의 대화 지점을 차례로 지나세요. 막사 위층과 옆방에서 대화를 마친 뒤 밖으로 나오세요.'],
 ['남부 조사','트리스에게 의뢰를 받고 솟아오른 대지 남부에서 퀘스트창에 표시된 사냥 목표를 채우세요. 영롱한 눈동자 1개를 챙겨 돌아오세요.']])
 add('Q21003','어촌 알베르타','화물 · 청소 · 의아한 서신 전달',[
 ['항구 심부름','어촌 알베르타에서 닐렘과 요한을 찾으세요. 화물 2개를 선원에게 전달하고 건물 안 화물도 확인하세요.'],
 ['오염된 곳 4곳 청소','요한과 대화한 뒤 표시된 곳 네 군데를 청소하고 요한에게 다시 보고하세요.'],
 ['의아한 서신 전달','발터 상단의 이아나 오페르타에게 편지를 받으세요. 두 곳에서 답장을 받아야 해요.','jalbe_in 67/95',letter],
 ['팔리에리아 에델 찾기','에델에게 편지를 건네고 답장을 받으세요. 나머지 수신인은 퀘스트창의 안내를 따라가세요.','jalbe_in 126/54',letter],
 ['이아나에게 답장 전달','답장 두 통을 모두 받은 뒤 발터 상단 건물로 돌아가세요.','jalbe_in 67/95',letter],
 ['잠입 준비','루나포마에서 아이반과 레하르의 대화를 진행하세요. 다시 어촌으로 가라는 안내가 뜨면 먼지 쌓인 상자를 조사하고 마리스텔라와 대화하세요.']])
 add('Q21004','교단 잠입','첫 번째 신전 탐색 · 일행과 합류',[
 ['신전 진입','아이반의 안내에 따라 솟아오른 대지 북부를 거쳐 기믈레 1층에서 일행과 만나세요.','jor_tmple1 186/72',ivan],
 ['신전 탐색 01','신전 서쪽에서 교단을 떠나려는 신도를 찾으세요.','jor_tmple1 110/190',ivan],
 ['신전 탐색 02','게임 내 길 안내를 따라 다음 조사 구역에서 신도와 대화한 뒤 나오세요. 두 번째 지점의 국내 좌표는 미확인입니다.'],
 ['신전 탐색 03','1층 북동쪽으로 가서 위층으로 올라갈 단서를 찾으세요. 같은 장소를 2차 잠입 때 다시 방문해요.','jor_tmple1 238/268',npc('72388/hidden')],
 ['일행과 합류','신전 남쪽 합류 지점으로 돌아와 조사 결과를 공유하세요.','jor_tmple1 188/72',npc('72388/hidden')],
 ['루나포마로','아이반과 대책을 논의하러 거점으로 돌아가세요.','jor_mbase 143/272',ivan],
 ['비늘섬을 거쳐 재합류','작은 배로 비늘섬에 가서 탄과 아이반을 만나세요. 루나포마로 복귀한 뒤 아이반과 다시 대화하세요.']])
 add('Q0408','기믈레 잠입','2차 교단 잠입 · 기도실 · 탄',[
 ['솟아오른 대지 북부','‘2차 교단 잠입’이 뜨면 북부에서 나도요와 합류하세요. 이미 신전 안이라면 다음 단계로 이동하세요.','jor_raise1 323/71',npc('72364/hidden')],
 ['신전 2층으로','기믈레 1층 북동쪽으로 가세요. 나도요를 만나 주의 사항을 듣고 경비병에게 가세요.','jor_tmple1 238/268',npc('72364/hidden')],
 ['경비병에게 입장 신청','안전한 장소에서 나도요와 먼저 대화하세요. 파티를 구성하고 경비병에게 등록한 뒤 다시 말을 걸어 입장하세요.','luna_sf2 198/263',temple],
 ['입장 직후 나도요','시작 지점 옆 나도요와 대화한 뒤 북동쪽 탄을 따라가세요. 인던 안에서는 자동 길 안내를 우선하세요.','',temple],
 ['기도실 ① 북동쪽','빌헬름과 대화해 이동하세요. 방에서 나온 뒤 반드시 탄을 눌러 다음 길 안내를 켜세요.','',temple],
 ['기도실 ② 북서쪽','신도와 대화하고 경비병을 처치하세요. 신도에게 다시 말을 건 뒤 방 밖의 탄을 클릭하세요.','',temple],
 ['기도실 ③ 남서쪽','경비병을 처치한 뒤 열린 통로로 들어가 신도와 대화하세요. 나와서 탄을 클릭하세요.','',temple],
 ['기도실 ④ 남동쪽','탄과 대화하고 경비병을 처치한 뒤 경비병을 다시 클릭해 기도실로 들어가세요.','',temple],
 ['수상한 곳 조사','빌헬름 주변에서 빛나는 조사 지점을 확인하세요. 딸깍 소리가 나는 곳에서 파티장이 통로를 여는 선택지를 고르세요.','',temple],
 ['동쪽 → 서쪽 경비병','동쪽에서 경비병을 처치한 뒤 빌헬름과 대화하세요. 서쪽에서도 전투를 마친 뒤 탄과 다시 대화하세요.','',temple],
 ['중앙 집결과 탈출','중앙에서 빌헬름과 대화하세요. 두 차례 전투 사이에 다시 말을 걸고, 마지막에 탄과 대화한 뒤 열린 출구를 밟으세요.','',temple],
 ['루나포마 중앙 막사','신전 밖에서 나도요와 합류한 뒤 루나포마로 돌아가세요. ‘조용한 곳으로’가 뜨면 중앙 막사 안으로 이동하세요.','mbase_in 116/186',npc('72504/hidden')],
 ['라인하르트와 대화','중앙 막사에서 라인하르트를 만나 유령선 이야기를 들으세요.','mbase_in 118/186',npc('72504/hidden')]])
 add('Q0409','정체불명의 유령선','마리스텔라 · 조사 지점 6곳 · 선장',[
 ['어촌 알베르타 항구','마리스텔라 발터와 대화해 유령선에 올라타세요. 반복 던전용 닐렘과 구분하세요.','jor_albe 191/186',npc(72570)],
 ['갑판 정리','선내에서 마리스텔라와 대화하고 나타난 선원들을 처치하세요.'],
 ['갑판 조사 ①~③','갑판 위 선미등 → 흔적 → 오래된 상자를 조사하고 포탈로 가세요. 해외 자료를 옮긴 명칭이라 게임 내 표기와 다를 수 있어요.'],
 ['선실 조사 ④~⑥','구겨진 서류를 확인하고 포탈을 지나세요. 침대 밑 상자와 녹슨 만년필을 조사한 뒤 다음 포탈로 이동하세요.'],
 ['유령선 선장','선장과 대화해 전투를 시작하고 처치한 뒤 다시 말을 거세요. 발터와 대화하고 방을 나와 마리스텔라를 만나세요.'],
 ['유령선의 정체','하선 후 항구의 마리스텔라에게 돌아가세요.','jor_albe 191/186',npc(72570)]])
 add('Q21005','검은 머리 짐승','타블렛 수리 · 벨레로피 2개 · 목격담 수집',[
 ['하이네의 타블렛','루나포마 중앙 막사에서 트리스와 대화하고 위층 독방에서 하이네의 타블렛을 확인하세요.','mbase_in 21/168',repair],
 ['벨레로피 2개','벨레로피 2개를 준비해 독방으로 돌아가세요. 지도는 재료를 건네는 곳이에요.','mbase_in 21/168',repair],
 ['하이네의 수리 돕기','첫 시도가 실패해도 독방에 남아서 다시 수리를 도우세요.','mbase_in 21/168',repair],
 ['트리스에게 보고','타블렛 수리가 끝나면 막사 안 트리스에게 소식을 전하세요.','mbase_in 92/123',repair],
 ['목격담 3개 수집','루나포마에서 지친 병사, 교단을 탈출한 신도, 부상당한 병사에게 각각 거대한 뱀에 대한 이야기를 들으세요.','',npc(71975)]])
 function later(id,summary,labels){
  const old=roDB.Research.filter(x=>x.quest_id===id)
  add(id,Q.find(q=>q[0]===id)[3],summary,old.map((x,i)=>[labels[i]||x.npc,x.action.replace(/^\[\d+\] .+? — [^:]+: /,'').replace(/Q\d{4}/g,'비밀 제단'),x.map&&x.x&&x.y?x.map+' '+x.x+'/'+x.y:'',x.url]))
 }
 later('Q0411','목격담 보고 · 장식문 · 탄',['중앙 막사 앞 트리스','탄과 나도요 찾기','신전 밖 장식문 조사','트리스에게 복귀','작은 방에서 냐르 만나기','장식문으로 복귀'])
 routes.Q0411.splice(5,1,...[
 ['장식문으로 복귀','북부 장식문 안에서 나도요와 대화한 뒤 문을 지나 하이네를 만나세요.'],
 ['태블릿과 알','전투 구역에서 태블릿을 사용한 뒤 대화와 마력 전달이 끝나면 알을 클릭하세요.'],
 ['탄과 전투','대화가 끝난 뒤 탄을 쓰러뜨리고 다음 장면을 기다리세요. 냐르와 대화하면 제단으로 이어져요.']
 ].map(([npc,action])=>({npc,action,foreign:true,status:'해외 공략 참고 · 국내 서버 차이 가능',url:wiki})))
 later('Q0410','수상한 책 · 빛나는 문 · 마력 차단',['제단 뒤 숨은 장소','수상한 책 작동','빛나는 문 통과','마력의 근원 차단','비늘섬의 냐르'])
 later('Q0412','하이네의 선물 · 성소 · 에피소드 종료',['나루터 풀숲 조사','비늘섬으로 돌아가기','냐르의 분신 만나기','결계 진입 후 대기','성소 안 라스간드 확인','냐르의 분신에게 보고','비늘섬에서 마무리'])
 const hints={
  Q0410:{3:'레하르와 대화한 뒤 구역의 적을 정리하세요. 문이 열리지 않으면 문에 다시 말을 걸어 보세요. 주술사와 전투를 마치고 이어지는 적을 막은 뒤 뱀 형상과 거대한 알을 확인하세요.'},
  Q0412:{4:'라스간드와 대화한 뒤 전투가 끝날 때마다 다시 대화해 다음 전투를 확인하세요. 마지막에는 냐르의 분신을 찾아보세요.'}
 }
 for(const [id,steps] of Object.entries(hints))for(const [i,t] of Object.entries(steps))routes[id][i].tip=t
 const oldIndex={Q0408:[0,4,0],Q0409:[2],Q0411:[0,1,2,3,4,5]}
 function resume(id,note){return note?.route21===1?note.step:oldIndex[id]?.[note?.step]??note?.step}
 return {ids,routes,titles,resume,kr,wiki}
})()
// Navigation uses existing quest notes; viewing a chapter never marks it completed.
function ep21Index(){
 go(4);$('#kind').value='21';$('#find').value='';filter()
}
function ep21Card(){
 const ids=EP21.ids
 const resume=Object.keys(c.notes).reverse().find(k=>ids.includes(k)&&c.notes[k]?.status==='진행중')
 const next=resume||ids.find(id=>c.notes[id]?.status!=='완료')||ids[0]
 return '<div class=epDoor><button onclick="ep21Index()">EP 21 · 영웅의 시대 <span>전체 순서 ›</span></button><button onclick="quest(\''+next+'\')">'+(resume?'이어서':'열기')+' · '+esc(EP21.titles[next])+' ›</button></div>'
}
function ep21List(qs){
 const rows=EP21.ids.map((id,i)=>{
  const n=c.notes[id],r=EP21.routes[id],step=EP21.resume(id,n)
  return `<button class=epRow onclick="quest('${id}')"><b>${String(i+1).padStart(2,'0')}</b><span>${esc(EP21.titles[id])}<small>${esc(r[step]?.npc||quests[id][10])}</small></span><em>${esc(n?.status||r.length+'단계')} ›</em></button>`
 }).join('')
 const rest=qs.filter(q=>!EP21.ids.includes(q[0]))
 return '<div class=epSheet><h3>영웅의 시대 · 메인 순서</h3><p>Lv.230 이상 · EP20 죽지 않는 자 완료<br>준비 추천　영롱한 눈동자 1개 · 벨레로피 2개</p>'+rows+['메인','일일'].map(type=>'<details><summary>'+(type==='메인'?'세부 퀘스트 이름으로 찾기':'일일 의뢰')+'</summary>'+listing([],rest.filter(q=>q[2]===type))+'</details>').join('')+'</div>'
}
function ep21Bar(id){
 const ids=EP21.ids
 if(quests[id][1]!=='21')return ''
 const idx=ids.indexOf(id)
 return `${id==='Q0408'?'<button class="start21 plain" onclick="quest(\'Q21001\')">처음 시작하나요? 얼음성부터 보기 ›</button>':''}<div class=epNav><button onclick="ep21Index()">☰ 전체 순서</button>${idx<0?'':`<select aria-label="에피소드 21 구간" onchange="quest(this.value)">${ids.map((k,j)=>'<option value="'+k+'" '+(id===k?'selected':'')+'>'+(j+1)+' / 10　'+EP21.titles[k]+'</option>').join('')}</select>`}</div>`
}
function ep21Hint(id,text){
 if(!EP21.routes[id]||!text)return ''
 const normed=cleanOCR(text)
 const hit=EP21.routes[id].filter(x=>cleanOCR(x.npc).length>=4&&normed.includes(cleanOCR(x.npc)))
 return hit.length===1?hit[0].action:''
}
