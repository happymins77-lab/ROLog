const guides={
 Q0324:[['듀리안','하수처리장에서 듀리안과 대화 · 이그드라실의 나뭇잎 1개 준비']],
 Q0325:[['나뭇잎','쓰러진 동료에게 이그드라실의 나뭇잎 1개 사용'],['마기','듀와 함께 하수처리장 9시 방향에서 마기 찾기'],['알프','12시 방향으로 이동해 알프에게 말 걸기'],['라시스','발전소에서 라시스와 대화']],
 Q0326:[['타마린','발전소 밖에서 타마린과 대화']],
 Q0327:[['저택관리자','저택관리자@에게 방문 등록']],
 Q0328:[['식당','식당의 맛짱과 대화']],
 Q0329:[['통신칩','자동인형의 통신칩 1개를 구한 뒤 맛짱에게 보고']],
 Q0330:[['정자','정자로 이동해 중계기 조사']],
 Q0341:[['실크','사육장 끝에서 실크에게 꼬리 전달']],
 Q0381:[['원시르간','원시 르간 20마리 처치 후 시드르간드 (240,244)에게 보고']],
 Q0382:[['저급마력핵','르간의 저급 마력핵 30개를 모아 미미르간드 (34,80)에게 전달']],
 Q0383:[['베르베르간드','요구 재료 4종을 각 10개 모아 베르베르간드 (37,75)와 대화']],
 Q0384:[['파부야사비간드','껍질 30개를 모아 파부야사비간드 (235,57)에게 전달']],
 Q0385:[['깔라마링','깔라마링과 리마키나 각 20마리 처치 후 하나더사라간드 (257,26)에게 보고']]
}
const cleanOCR=t=>String(t||'').normalize('NFKC').toLowerCase().replace(/[^가-힣a-z0-9]/g,'')
function candidates(text){
 const s=cleanOCR(text)
 if(s.length<2)return []
 const pairs=new Set(Array.from(s,(_,i)=>s.slice(i,i+2)))
 return Q.filter(q=>q[2]!=='구자료').map(q=>{
 let [id,,,name]=q,n=cleanOCR(name.replace(/^메모리얼 던전『(.+)』$/,'$1')),exact=s.includes(n),count=0
 for(let i=0;i<n.length-1;i++)if(pairs.has(n.slice(i,i+2)))count++
 let sim=count/Math.max(1,n.length-1),rules=guides[id]||[],hits=rules.filter(([word])=>s.includes(word)),hint=hits.length===1?hits[0][1]:rules.length===1?rules[0][1]:''
 let score=exact?100+Math.min(30,n.length*2):n.length>=4&&count>=3&&sim>=.63?sim*65:0
 if(exact&&score){let r=rowsBy('Research',id).filter(x=>x.npc&&cleanOCR(x.npc).length>=2&&s.includes(cleanOCR(x.npc)));if(r.length===1)hint=r[0].action}
 if(exact&&routes[id]){let steps=routes[id].split(';').map(r=>r.split('|')).filter(r=>cleanOCR(r[0]).length>=4&&s.includes(cleanOCR(r[0])));if(steps.length===1)hint=steps[0][2]}
 if(hits.length&&score)score+=10
 if(q[2]==='일일'&&score&&s.includes('일일'))score+=5
 if(id==='Q0408'&&s.includes('2차교단잠입')){exact=true;score=145}
 const found=ep21Hint(id,text)
 if(found){hint=found;score=Math.max(score,exact?140:79)}
 return {q,score,exact,hint,hits}
 }).filter(r=>r.score).sort((a,b)=>b.score-a.score).slice(0,3)
}
function showMatches(){
 let text=$('#ocrtext').value.trim(),list=candidates(text).filter(x=>!$('#ocrtext').dataset.auto||(x.exact?cleanOCR(x.q[3]).length>=3||cleanOCR(text)===cleanOCR(x.q[3]):x.score>=48&&/[가-힣]{3}/.test(cleanOCR(text)))),out=$('#possibles')
 out.innerHTML=!text?'':!list.length?'<p>일치하는 항목을 찾지 못했어. 제목만 남겨 보거나 오타를 고쳐 줘.</p><button onclick="go(4)">전체 퀘스트 찾기</button>':'<b>후보 '+list.length+'개 · 퀘스트 제목을 확인해 줘</b>'+list.map(({q,exact,hint,hits},i)=>`<article><small>${esc(q[1])} · ${esc(q[2])} · ${esc(q[10]||q[0])} · ${exact?'제목 일치':'부분 일치'}</small><h3>${esc(q[3])}</h3>${hits.length===1?'<small>인식 단서 · '+esc(hits[0][0])+'</small>':''}<p>${esc(hint||(q[0]==='Q0160'?'밴 · 아엘로 대화 여부로 다음 위치 확인':c.notes[q[0]]?.note||((routes[q[0]]||rowsBy('Research',q[0]).length)?'진행 단서를 선택해 다음 행동을 확인해.':q[9]?'연결 던전 입구 확인 가능':starts[q[0]]?'시작 NPC 확인 가능':''))||(guides[q[0]]?'여러 단계가 있어. 설명의 NPC 이름을 확인해 줘.':'단계별 안내 미등록 · 검색과 메모 가능'))}</p><div class=bar><button class=cta data-choice="${i}">${guides[q[0]]||routes[q[0]]||rowsBy('Research',q[0]).length||q[0]==='Q0160'?'다음 행동 보기':q[9]||starts[q[0]]?'시작 위치 보기':'자료 및 메모'}</button>${link(q[11],'원문 보기')}</div></article>`).join('')
 out.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{
 let {q,hint}=list[+b.dataset.choice],id=q[0]
 stopScan();quest(id,hint)
 let f=$('#noteform'),v=f.elements
 if(!c.notes[id])v.st.value='진행중'
 if(routes[id])return
 if(hint&&!v.note.value)v.note.value=hint
 else if(hint&&v.note.value!==hint){let add=document.createElement('button');add.type='button';add.textContent='안내를 기존 메모에 추가';add.onclick=()=>{v.note.value+='\n'+hint;add.remove()};v.note.before(add)}
 })
}
let assets,runNo=0,activeWorker,blobURL
function loadOCR(){
 if(!assets)assets=Promise.all(['ocr/tesseract.min.js','ocr/bundle.js'].map(src=>new Promise((resolve,reject)=>{
 let script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=reject;document.head.append(script)
 }))).catch(e=>{assets=null;throw e})
 return assets
}
function stopScan(){
 runNo++;activeWorker?.terminate();activeWorker=null
 if(blobURL)URL.revokeObjectURL(blobURL);blobURL=null
}
function scan(){
 stopScan()
 modal('스크린샷 분석',`<div id=scanbox><div class=bar><img src=detective.webp width=66 alt=""><div class=grow><b>${esc(c.name)} · 퀘스트 이어하기</b><br>제목과 설명이 보이게 퀘스트창만 캡처해 줘.</div></div>
 <div id=dropzone><label>이미지 선택<input id=shot type=file accept="image/*"></label><small>Ctrl + V 붙여넣기 · 끌어놓기</small></div>
 <small>기기 안에서 한글을 읽어요. 사진은 전송하거나 저장하지 않아요.</small>
 <div id=cropbox hidden><small>제목과 설명 부분을 드래그한 뒤 다시 읽어 줘.</small><canvas style="display:block;width:100%;touch-action:none;cursor:crosshair" id=preview></canvas><button id=recrop disabled>선택 영역 다시 읽기</button></div><div id=reading role=status></div><textarea id=ocrtext maxlength=2500 placeholder="인식 결과를 고치거나 퀘스트 이름과 설명을 직접 입력하세요."></textarea>
 <div id=possibles></div></div>`)
 $('#shot').onchange=e=>{let f=e.target.files[0];e.target.value='';if(f)readQuest(f)}
 $('#dropzone').ondragover=e=>e.preventDefault()
 $('#dropzone').ondrop=e=>{e.preventDefault();let f=e.dataTransfer.files[0];if(f)readQuest(f)}
 $('#ocrtext').oninput=()=>{delete $('#ocrtext').dataset.auto;if(activeWorker||$('#reading').dataset.busy){stopScan();$('#reading').textContent='직접 입력 중';delete $('#reading').dataset.busy}showMatches()}
}
dlg.addEventListener('close',()=>{if(!dlg.open&&$('#scanbox')){stopScan();dlg.innerHTML=''}})
document.addEventListener('paste',e=>{
 let f=Array.from(e.clipboardData?.files||[]).find(f=>f.type.startsWith('image/'))
 if(!f||dlg.open&&!$('#scanbox')||!dlg.open&&![0,4].includes(page))return
 e.preventDefault();if(!dlg.open)scan();readQuest(f)
})
function cropQuest(pic){
 let box=$('#cropbox'),el=$('#preview'),btn=$('#recrop'),src=document.createElement('canvas')
 let k=Math.min(1,3200/Math.max(pic.width,pic.height))
 src.width=el.width=Math.max(1,Math.round(pic.width*k));src.height=el.height=Math.max(1,Math.round(pic.height*k))
 src.getContext('2d').drawImage(pic,0,0,src.width,src.height)
 let ctx=el.getContext('2d'),start,rect
 box.hidden=false;btn.disabled=true;ctx.drawImage(src,0,0)
 function pos(e){let r=el.getBoundingClientRect();return [Math.max(0,Math.min(el.width,(e.clientX-r.left)*el.width/r.width)),Math.max(0,Math.min(el.height,(e.clientY-r.top)*el.height/r.height))]}
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);start=pos(e);btn.disabled=true}
 el.onpointermove=e=>{if(!start)return;let [x,y]=pos(e),[a,b]=start;rect=[Math.min(x,a),Math.min(y,b),Math.abs(x-a),Math.abs(y-b)]
 ctx.drawImage(src,0,0);ctx.fillStyle='#16082ba0';ctx.fillRect(0,0,el.width,el.height);ctx.drawImage(src,...rect,...rect);ctx.strokeStyle='#ffc944';ctx.lineWidth=el.width/200;ctx.strokeRect(...rect);btn.disabled=rect[2]<12||rect[3]<8}
 el.onpointercancel=el.onpointerup=()=>start=null
 btn.onclick=()=>{let c=document.createElement('canvas');c.width=rect[2];c.height=rect[3];c.getContext('2d').drawImage(src,...rect,0,0,c.width,c.height);c.toBlob(f=>{if(f&&el.isConnected)readQuest(f,true)})}
}
async function readQuest(file,cropped=false){
 stopScan()
 let token=runNo,info=$('#reading'),field=$('#ocrtext'),pic,canvas,timeout
 const live=()=>token===runNo&&dlg.open&&info.isConnected
 field.dataset.auto='1';field.value='';showMatches();info.dataset.busy='1';info.textContent='이미지 확인 중…'
 try{
 if(!file.type.startsWith('image/')||file.size>20000000)throw Error('image')
 pic=await createImageBitmap(file)
 if(!live())return
 if(!cropped)cropQuest(pic)
 let scale=Math.min(4,2400/Math.max(pic.width,pic.height))
 canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(pic.width*scale));canvas.height=Math.max(1,Math.round(pic.height*scale))
 let ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(pic,0,0,canvas.width,canvas.height);pic.close()
 let pixels=ctx.getImageData(0,0,canvas.width,canvas.height),v=pixels.data,sum=0
 for(let i=0;i<v.length;i+=4){v[i]=Math.round(v[i]*.3+v[i+1]*.59+v[i+2]*.11);sum+=v[i]}
 let dark=sum*4/v.length<132
 for(let i=0;i<v.length;i+=4)v[i]=v[i+1]=v[i+2]=((dark?255-v[i]:v[i])-128)*1.45+128
 ctx.putImageData(pixels,0,0)
 info.textContent='한글 인식기 준비 중 · 첫 사용 시 약 10MB 다운로드'
 let fail;let limit=new Promise((_,reject)=>{fail=reject;timeout=setTimeout(()=>reject(Error('timeout')),80000)})
 await Promise.race([loadOCR(),limit]);if(!live())return
 blobURL=URL.createObjectURL(new Blob([window.ocrSource],{type:'text/javascript'}))
 let work=Tesseract.createWorker('kor',1,{workerPath:blobURL,workerBlobURL:false,cacheMethod:'none',langPath:'./ocr',corePath:'./ocr/local.js',errorHandler:fail,logger:m=>{if(live()&&m.status==='recognizing text')info.textContent='글자 읽는 중 '+Math.round(m.progress*100)+'%'}})
 work.then(w=>{if(!live())w.terminate()},()=>{})
 let w=await Promise.race([work,limit]);if(!live())return
 activeWorker=w
 let best='',score=-1,gray=v.slice()
 for(let mode of ['6','11','6']){
 await w.setParameters({tessedit_pageseg_mode:mode,preserve_interword_spaces:'1'})
 let {data}=await Promise.race([w.recognize(canvas),limit]);if(!live())return
 let t=data.text.trim().slice(0,2500),a=candidates(t),ko=(t.match(/[가-힣]/g)||[]).length,value=(a[0]?.score||0)+data.confidence*.25+Math.min(ko,25)-Math.min(20,(t.match(/[a-z]/gi)||[]).length)
 if(value>score){best=t;score=value}
 if(a[0]?.exact&&data.confidence>=70&&cleanOCR(a[0].q[3]).length>=4)break
 for(let i=0;i<v.length;i+=4)v[i]=v[i+1]=v[i+2]=gray[i]>(mode==="6"?155:106)?255:0
 ctx.putImageData(pixels,0,0)
 }
 field.value=best;info.textContent=best?(candidates(best)[0]?.exact?'제목 후보 확인 · 설명도 맞는지 확인해 줘.':'인식 불확실 · 제목만 잘라 다시 읽거나 직접 입력해 줘.'):'글자가 흐릿해. 퀘스트창만 잘라 다시 시도해 줘.'
 showMatches()
 }catch(e){if(live())info.textContent=e?.message==='image'?'20MB 이하 이미지로 선택해 줘.':'이미지를 읽지 못했어. PNG 또는 JPG로 다시 시도하거나 직접 입력해 줘.'}
 finally{clearTimeout(timeout);pic?.close();if(canvas)canvas.width=canvas.height=0;if(live()){delete info.dataset.busy;stopScan()}}
}

const campRoute=[
 ['아직 밴과 대화 전','원정대원 밴','미드가르드 연합 주둔지 · 사령실 앞 (X 220, Y 246). 아래 좌표를 복사해서 게임 채팅창에 붙여넣고 Enter를 눌러.','mid_camp 220/246'],
 ['밴과 대화함','대원 아엘로','엘 디카스테스로 가려면 사령실에 들어가 1층 입구의 아엘로와 대화해. 여기서부터 연계 퀘스트야.','mid_campin 93/114'],
 ['아엘로와 대화함','2층 오른쪽 병사','사령실 2층 오른쪽 병사에게 말을 걸어.'],
 ['병사와 대화함','마누크에서 온 사파','통역 퀘스트로 얻은 지혜의 왕의 반지를 착용하고 2층 사파와 대화해. 같은 대사가 나올 때까지 말을 걸어.']
]
function routePanel(id,hint){
 const ep=EP21.routes[id],extraRows=ep||rowsBy('Research',id),r2=extraRows.length>0,local=rowsBy('NPC',id)
 const special=id==='Q0160',ordered=r2||special||!!routes[id],q=quests[id],d=db[q[9]],start=starts[id]
 const rows=r2?extraRows.map((x,j)=>[(j+1)+' · '+x.action.slice(0,54)+(x.npc?' · '+x.npc:''),x.npc||'진행 목표',x.action,x.map&&x.x&&x.y&&!/충돌|보류/.test(x.status)?x.map+' '+x.x+'/'+x.y:'']):special?campRoute.map((r,j)=>[...r.slice(0,3),local[j]?local[j].map+' '+local[j].x+'/'+local[j].y:r[3]]):routes[id]?routes[id].split(';').map(x=>x.split('|')):(guides[id]||[]).map(([key,action])=>[key,key,action])
 if(!rows.length&&d)rows.push(['입구',d[6],'연결 던전 입구 · '+d[0],d[7]?.replace('/navi ','')])
 if(!rows.length&&start)rows.push(['시작',start[1],start[0]+'에서 시작해.'])
 const entry=!ordered&&!guides[id], src=special?inv(4007):routes[id]?guideSource(id):guides[id]?q[11]:d?d[14]:related[id]
 const refs=link(src,entry&&!d&&!start?'제목 관련 인벤 글 · 단계 미검증':'참고 자료')+(d?link(d[15],'라그마야 던전'):'')
 if(/^Q038[1345]$/.test(id))rows[0][3]='jor_nest '+q[10].match(/\d+\/\d+/)[0]

 const panel=$('#directions'),form=$('#noteform'), fields=form.elements
 if(!rows.length&&(points[id]||rowsBy('Foreign',id).length)){panel.innerHTML='<b>해외 공략 위치만 등록됨</b><p>아래 목록에서 경유지를 선택하세요. 현재 단계와 국내 NPC 좌표는 미확인입니다.</p>'+refs;return}
 if(!rows.length){
 panel.innerHTML=refs+'<p></p><b>단계별 안내 미등록</b><p>퀘스트 제목과 설명을 다시 확인해 줘. 아래에서 제목으로 진행 방법을 찾거나 다른 후보를 선택할 수 있어.</p>'+link('https://www.google.com/search?q='+encodeURIComponent('라그나로크 "'+quests[id][3]+'" 인벤 퀘스트'),'이 퀘스트 검색')+link(quests[id][11],'원문')+'<button onclick="scan()">다시 분석</button>'
 return
 }
 let saved=ep?EP21.resume(id,c.notes[id]):c.notes[id]?.step
 let i=hint&&rows.some(r=>r[2]===hint)?rows.findIndex(r=>r[2]===hint):Number.isInteger(saved)&&rows[saved]?saved:rows.length===1?0:rows.findIndex(r=>r[2]===hint)
 if(i<0 && ordered)i=0
 function draw(){
  const row=rows[i],research=extraRows[i]
  let pos=row?.[3],status=research?.status||'',srcUrl=research?.url
  if(!ep&&!pos&&research?.npc&&!/충돌|보류/.test(status)){
   const matches=local.filter(x=>x.npc===research.npc&&x.map&&x.x&&x.y&&!/충돌|보류/.test(x.status))
   if(matches.length===1){
    const n=matches[0]
    pos=n.map+' '+n.x+'/'+n.y;status='후보 좌표 · 미실측 · '+n.status;srcUrl=n.url
   }
  }
  if(!r2&&!special&&id!=='Q0382'&&!pos){
   pos=points[id]?.[1]?.[stepPoint[id]?.[i]]
   if(pos)status='해외 참고 · 국내 미확인'
  }
  if(special){status=local[i]?.status;srcUrl=local[i]?.url}
  const cmd=/^[-@a-zA-Z0-9_]+ \d+\/\d+$/.test(pos)?'/navi '+pos:''
  form.dataset.step=String(i)
  const steps=rows.map(([label,name,action],j)=>{
   const title=id==='Q0491'?['디엔과 대화','관리자 4명 조사','리드쉬와 대화','카야에게 이동','타티오와 대화','루키에게 의뢰 받기'][j]:null
   const caption=ep?name:title||(r2?((extraRows[j].npc?extraRows[j].npc+' · ':'')+action.slice(0,28)):label)
   return `<button data-stage="${j}" aria-current="${j===i?'step':'false'}" class="${ordered&&j<i?'past':''}" title="${esc(action)}"><b>${ordered&&j<i?'✓':j+1}</b><span>${esc(caption)}</span></button>`
  }).join('')
  const chapter=EP21.ids.indexOf(id),next=ep&&EP21.ids[chapter+1]
  const jump=ordered&&rows.length>1?`<select class=stagePicker aria-label="진행 단계 선택" id=stagePicker>${rows.map((r,j)=>'<option value="'+j+'" '+(j===i?'selected':'')+'>'+(j+1)+' / '+rows.length+'　'+esc(ep?r[1]:r[1]==='진행 목표'?r[2].slice(0,24):r[1]+' · '+r[2].slice(0,16))+'</option>').join('')}</select>`:''
  const help=id==='Q0408'&&i<=10?'<details class=epHelp><summary>기도실에서 길 안내가 끊겼나요?</summary><p>기도실 밖에서 탄을 다시 클릭하세요. 전투가 끝났는지 확인하고 파티장이 다음 지점으로 먼저 이동하세요.</p>'+link(EP21.kr,'탄 대화 공략')+'</details>':''
  panel.innerHTML=`<section class=qsteps><h2>📋 ${ordered?'진행 단계':'진행 단서'} <small>${i+1} / ${rows.length}</small></h2>
  <div class=qrail>${steps}</div>${link(research?.url,'공략 출처')||refs}</section>
  <section class=qgoal aria-live=polite>${jump}<h2>📜 현재 목표</h2>
  <div>${row?`<small>${ordered?'STEP '+String(i+1).padStart(2,'0'):entry?'시작 위치 · 단계 미확인':'진행 단서'}</small>
  <h3>${esc(row[1])}</h3>${research?.foreign?'<strong class=epForeign>해외 공략 참고 · 국내와 다를 수 있어요</strong>':''}<p>${esc(row[2])}</p>`:'<p>현재 퀘스트창과 일치하는 단서를 선택하세요.</p>'}
  ${special?'<small>밴과 대화한 뒤부터는 연계 퀘스트입니다.</small>':''}</div>
  ${research?.tip?'<details class=epHelp><summary>전투 진행 팁 · 해외 참고</summary><p>'+esc(research.tip)+'</p>'+link(EP21.wiki,'참고 공략')+'</details>':''}
  ${help}
  ${ordered&&rows[i+1]?'<div class=nextGoal><b>다음 단계</b><p>'+esc(ep?rows[i+1][1]:rows[i+1][2])+'</p></div>':''}
  ${ordered?`<div class=qmove><button id=backStep ${i<=0?'disabled':''}>‹ 이전 단계</button><button class=cta id=forward ${i===rows.length-1&&!next?'disabled':''}>${i===rows.length-1&&next?'다음 구간 ›':'다음 단계 ›'}</button></div><small>${i===rows.length-1&&next?'다음 구간 · '+esc(EP21.titles[next])+' (완료는 직접 저장)':'단계 이동 시 진행 중으로 자동 저장됩니다.'}</small>`:''}
  </section>
  <section class="qplace ${ep&&!cmd?'epTextOnly':''}"><h2>${ep&&!cmd?'참고 자료':'📍 NPC 위치'}</h2>
  <small>${esc(status||'국내 실측 여부 미확인')}</small>
  ${cmd?'<code>'+esc(cmd)+'</code><button id=navcopy>좌표 복사</button>'+npcMap(cmd,row?.[1]||'목표'):ep?'':'<p>이 단계에 연결된 좌표가 없습니다.</p>'}
  ${link(srcUrl,cmd?'위치 자료':'공략 출처')}${research&&!ep?refs:''}</section>`
  const active=panel.querySelector('[aria-current="step"]')
  if(active){
   const rail=active.parentElement
   rail.scrollTop=active.offsetTop-rail.clientHeight/3
   rail.scrollLeft=active.offsetLeft-12
  }
  function move(j){
   if(!rows[j]||j===i)return
   i=j;draw();fields.st.value='진행중';saveQuest(id)
   if(window.innerWidth<=800)panel.scrollIntoView({block:'start'})
  }
  panel.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>move(+b.dataset.stage))
  if(ordered){
   $('#backStep').onclick=()=>move(i-1)
   $('#forward').onclick=()=>{
    if(i===rows.length-1&&next){quest(next);return}
    move(i+1)
   }
   if(jump)$('#stagePicker').onchange=e=>move(Number(e.target.value))
  }
  if(cmd)$('#navcopy').onclick=async e=>{
   const b=e.currentTarget
   try{await navigator.clipboard.writeText(cmd);b.textContent='복사 완료'}
   catch{b.textContent='위 명령어를 직접 복사하세요'}
  }
 }
 draw()
}
function questCoverage(q){
 let id=q[0]
 if(q[2]==='구자료')return '구자료'
 return EP21.routes[id]||rowsBy('Research',id).length||routes[id]||guides[id]||id==='Q0160'?'행동 안내':(points[id]||rowsBy('Foreign',id).length)?'공략 좌표':q[9]||starts[id]?'시작 위치':related[id]?'관련 글':'단계 미등록'
}

function showPoints(id){
 const legacy=points[id], seen=new Set(), records=[]
 function add(pos,name,url,status){if(!pos||seen.has(pos)||!/^[-@a-zA-Z0-9_]+ \d+\/\d+$/.test(pos))return;seen.add(pos);records.push({pos,name,url,status})}
 const compare=rowsBy('Compare',id)
 for(const row of rowsBy('Foreign',id)){
  const ref=compare.find(x=>x.해외지점===row.참고지점),i=legacy?.[1].indexOf(row.참고지점)
  add(row.참고지점,ref?.동일좌표대상||(i>=0?legacy[2][i]:'')||'참고 지점',row.해외출처,ref?.판정||'해외 참고 · 국내 미확인')
 }
 if(legacy)legacy[1].forEach((pos,i)=>add(pos,legacy[2][i]||'참고 지점',legacy[0],'해외 참고 · 국내 미확인'))
 if(!records.length)return
 const coords=records.map(x=>x.pos),names=records.map(x=>x.name)
 const box=document.createElement('details')
 box.open=!rowsBy('Research',id).length&&!routes[id]&&!guides[id]&&id!=='Q0160'
 box.innerHTML='<summary>공략 위치 '+coords.length+'곳 · 지도 및 복사</summary><p>해외 서버 참고용입니다. NPC 외에 입구와 조사 지점이 포함되며, 한국 서버 위치와 다를 수 있습니다. @가 들어간 인스턴스 내부 좌표는 위치 참고용입니다.</p>'+'<select aria-label="공략 위치"><option value="">지도를 볼 위치 선택</option>'+coords.map((v,i)=>'<option value="'+i+'">'+(i+1)+'. '+esc(names[i]||'지점')+' · '+esc(v)+'</option>').join('')+'</select><div></div>'
 $('#directions').after(box)
 const sel=box.querySelector('select'),out=box.lastElementChild
 sel.onchange=()=>{
 if(!sel.value){out.innerHTML='';return}
 const pos=coords[+sel.value],cmd='/navi '+pos
 out.innerHTML='<div class=bar><code>'+esc(cmd)+'</code><button type=button>좌표 복사</button></div><small>'+esc(records[+sel.value].status)+' '+link(records[+sel.value].url,'해외 참고 자료')+'</small>'+npcMap(cmd,names[+sel.value]||'공략 지점')
 const btn=out.querySelector('button')
 btn.onclick=async()=>{try{await navigator.clipboard.writeText(cmd);btn.textContent='복사 완료'}catch{btn.textContent='명령어를 직접 복사해 주세요'}}
 }
 if(coords.length===1){sel.value='0';sel.onchange()}
}

// Existing progress is remapped by identical action text; ambiguous/unmatched step numbers alone are cleared.
const round14StepMap={"Q0405":[],"Q0406":[null],"Q0407":[null],"Q0408":[1],"Q0410":[],"Q0411":[null],"Q0412":[],"Q0413":[],"Q0414":[],"Q0415":[],"Q0416":[1],"Q0417":[1],"Q0418":[1],"Q0419":[],"Q0420":[],"Q0421":[1],"Q0422":[1],"Q0423":[1],"Q0424":[1],"Q0425":[],"Q0426":[null],"Q0427":[null],"Q0428":[],"Q0429":[],"Q0430":[null],"Q0432":[],"Q0433":[],"Q0434":[],"Q0435":[],"Q0436":[],"Q0437":[],"Q0438":[],"Q0439":[],"Q0440":[],"Q0441":[],"Q0442":[],"Q0443":[],"Q0444":[],"Q0445":[],"Q0446":[],"Q0447":[],"Q0448":[],"Q0449":[],"Q0450":[],"Q0451":[],"Q0452":[],"Q0453":[],"Q0454":[],"Q0455":[],"Q0456":[],"Q0457":[]};
function migrateRound14(s){if(!s||Number(s.rologDataRevision||0)>=14)return false;for(const ch of s.chars||[]){for(const [id,map] of Object.entries(round14StepMap)){const note=ch.notes?.[id];if(!note||!Number.isInteger(note.step))continue;const n=map[note.step];if(Number.isInteger(n))note.step=n;else delete note.step;}}s.rologDataRevision=14;return true;}
