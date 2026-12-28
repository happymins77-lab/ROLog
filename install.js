let installEvent,worker,networkStatus='오프라인 준비 중',restarting=false
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone
function installation(){
 return `<div class=installBox><img width=54 height=54 src="app-180.png" alt=""><div><b>ROLog · ${standalone()?'앱 모드':'모바일 설치'}</b><br><small data-status></small><br><small data-loot-date>${LootFeed.info()}</small><br><small data-guide>${ROFeed.info()}</small></div>
 <div class=tools>${standalone()?'':'<button class=cta onclick="installApp()">홈 화면에 설치</button>'}<button onclick="updateApp()" data-update>업데이트 확인</button></div></div>`
}
function updateStatus(){
 document.querySelectorAll('[data-status]').forEach(el=>el.textContent=(navigator.onLine?'온라인':'오프라인')+' · '+networkStatus)
 document.querySelectorAll('[data-update]').forEach(el=>el.textContent=worker?.waiting?'새 버전 적용':'업데이트 확인')
}
function installHelp(){modal('홈 화면에 설치',`<p><b>iPhone · Safari</b><br>공유 메뉴에서 ‘홈 화면에 추가’를 누르고 ‘웹 앱으로 열기’가 보이면 켜세요.</p><p><b>Android · Chrome</b><br>오른쪽 위 ⋮ → 홈 화면에 추가 → 설치를 선택하세요.</p><p>설치한 앱에서 설정 → 백업 복원으로 이전 기록을 가져오세요. 클라우드가 설정된 경우 설정에서 Google 계정을 연결할 수 있습니다.</p><small>HTTPS로 배포한 주소에서 열어야 합니다.</small>`)}
async function installApp(){
 if(!installEvent)return installHelp()
 const e=installEvent;installEvent=null
 try{await e.prompt();await e.userChoice}catch{installHelp()}
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e})
addEventListener('appinstalled',()=>{installEvent=null;msg('설치 완료')})
async function updateApp(){
 ROFeed.check();LootFeed.check()
 if(!worker)return installHelp()
 if(worker.waiting){restarting=true;worker.waiting.postMessage('apply');return}
 try{await worker.update();msg(worker.installing?'업데이트를 내려받고 있어요':worker.waiting?'새 버전을 적용하세요':'앱 코드가 최신입니다')}catch{msg('인터넷 연결을 확인하세요')}
 updateStatus()
}
for(const e of ['online','offline'])addEventListener(e,updateStatus)
async function setup(){
 if(location.protocol==='file:'||!('serviceWorker' in navigator)){networkStatus='설치는 배포 주소에서 가능';updateStatus();return}
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(restarting)location.reload()})
 try{
 worker=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
 function watch(){
 let w=worker.installing
 if(!w)return
 w.addEventListener('statechange',()=>{
 if(w.state==='installed'){networkStatus=worker.active?'새 버전 준비 완료':'오프라인 사용 가능'}
 if(w.state==='redundant')networkStatus='다운로드 실패 · 다시 확인하세요'
 updateStatus()
 })
 }
 worker.addEventListener('updatefound',watch);watch()
 await navigator.serviceWorker.ready
 networkStatus=worker.waiting?'새 버전 준비 완료':'오프라인 사용 가능';updateStatus()
 }catch{networkStatus='설치 준비 실패 · 연결 확인';updateStatus()}
}
