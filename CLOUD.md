# ROLog 2.1 · Google 로그인과 기기 간 동기화

기존 GitHub Pages 운영 주소(`https://happymins77-lab.github.io/ROLog/`)와 화면 구성, 지도, 공략·잡템 자동 갱신(`feature/rolog-2-preview`, `updates/`)을 그대로 유지하면서 **개인 기록만 선택적으로 동기화**합니다. 기본 설정(`window.ROLOG_FIREBASE = null`)은 기기 전용 저장 모드입니다.

## 운영 구조

- **호스팅**: 기존 GitHub Pages 정적 PWA 유지 (별도 백엔드·Cloud Run·결제 계정 미사용).
- **연결 프로젝트**: Firebase Spark(무료 요금제) `rolog-73592` / 기본 Firestore `(default)` (`asia-northeast3`, 서울) / 허용 도메인 `happymins77-lab.github.io`.
- **인증·저장**: 브라우저가 Firebase 웹 SDK(`gstatic.com/firebasejs/13.5.1`)로 Firebase Authentication(Google 로그인)과 Cloud Firestore(`rologProfiles/{uid}`)에 직접 연결합니다.
- **저장 범위**: 캐릭터 목록, 숙제 완료 기록, 퀘스트 단계·메모, 테마 및 선택 캐릭터만 JSON 한 벌(`schema: 1`, `revision`)로 저장합니다. 삭제 복구용 `removed`, 지도, 공략 DB, OCR 이미지, 인증 토큰은 포함하지 않습니다.
- **보안 규칙**: `firestore.rules`로 Google 로그인한 본인 UID의 단건 조회(`get`), 최초 생성(`revision == 1`), 순차 수정(`revision + 1`), 800,000바이트 이하만 허용하며 목록 조회(`list`)·삭제·타인/비로그인 접근을 차단합니다.

## Firebase Spark(무료) 수동 설정 절차

결제 계정이나 신용카드 등록 없이 사용자 관리형 **Firebase Spark 무료 요금제**로 구성하는 순서입니다.

1. [Firebase 콘솔](https://console.firebase.google.com/)에서 개인 Google 계정으로 로그인하고 표시되는 약관을 직접 확인한 뒤, ROLog 전용 새 프로젝트를 Spark 무료 요금제로 생성합니다.
2. **Build → Firestore Database**에서 기본 데이터베이스를 생성합니다. 위치는 서울(`asia-northeast3`)을 우선 선택합니다(기존 DB가 있다면 위치를 바꾸지 마세요).
3. **Build → Authentication → Sign-in method**에서 **Google** 로그인 제공자를 켭니다. **Authentication → Settings → Authorized domains**에 `happymins77-lab.github.io`를 추가합니다(경로 `/ROLog/`는 제외).
4. **Project settings → Your apps → 웹 앱 추가**에서 웹 앱을 등록하고 발급된 공개 설정 중 `apiKey`, `authDomain`, `projectId`, `appId` 4개 값만 `cloud-config.js`의 `window.ROLOG_FIREBASE`에 입력합니다. 서비스 계정 키, OAuth 비밀키, 토큰, 개인 JSON 백업은 저장소에 넣지 마세요.
5. **Firestore Database → Rules**에서 저장소의 `firestore.rules` 내용을 검토 후 게시합니다. 다른 앱과 공유하는 프로젝트라면 기존 컬렉션 규칙을 덮어쓰지 말고 `rologProfiles/{uid}` 규칙만 병합하세요.
6. 저장소 루트에서 `node assets.cjs`를 실행해 `sw.js` 자산 해시를 갱신하고, `node sync.test.cjs`, `node update.test.cjs`, `node loot.test.cjs` 통과를 확인한 뒤 배포합니다.

## 최초 백업 및 기기 연결 방법

1. **연결 전 백업**: 기존 기기(PC·모바일 각각)에서 **설정 → 전체 백업 저장**으로 JSON 파일을 보관합니다.
2. **기준 기기 연결**: 설정 → **Google 로그인**을 누릅니다. 기기와 클라우드의 캐릭터·레벨·기록 유무가 표시되며, 선택 전에는 자동으로 업로드하거나 덮어쓰지 않습니다. 기준 기기에서 **이 기기 기록 사용**을 선택합니다.
3. **보조 기기 연결**: 두 번째 기기에서 같은 Google 계정으로 로그인한 뒤 **클라우드 기록 사용**을 선택합니다. 양쪽에 모두 기록이 있으면 병합하지 않고 선택한 쪽으로 전체 교체하며, 교체 전 사본 1벌을 해당 브라우저에 먼저 보관합니다(백업 저장에 실패하면 교체를 중단합니다).
4. **로그아웃·계정 전환**: 로그아웃해도 이 기기의 기록과 교체 전 사본은 남습니다. 다른 계정으로 전환해도 사용자가 기준본을 선택하기 전까지 이전 기기 기록을 자동 전송하지 않습니다.

## 동작, 제한 및 오류 복구

- **실시간 동기화**: 기기 저장 650ms 후 Firestore 트랜잭션으로 `revision`을 비교해 반영합니다. 입력창이나 모달 편집 중에는 편집 완료 후 반영합니다.
- **동시 수정·오프라인 충돌**: 오프라인에서 양쪽 기기를 각각 수정했거나 버전이 엇갈리면 자동 덮어쓰기를 멈추고 양쪽 요약을 보여줍니다. 유지할 쪽을 선택하고, 밀려난 기록이 필요하면 **교체 전 JSON 저장** 버튼으로 내려받으세요.
- **오류 시 기기 기록 유지**: 로그인 전, 오프라인, 인증/팝업 차단, 권한 거부, 용량 초과(800,000바이트), 할당량 초과 상태에서도 로컬 기기 기록은 그대로 유지되며 상태 문구가 표시됩니다. Android 설치형 PWA에서 로그인 팝업이 제한되면 일반 Chrome 브라우저에서 같은 주소를 열어 로그인해 확인하세요.
- **주의**: 별도의 서버 백업 이력은 없으므로 중요 변경 전에는 주기적으로 **전체 백업 저장**을 권장합니다. 동시에 여러 탭에서 편집하지 마세요.

## 동기화 비활성화 및 롤백

문제 발생 시 **클라우드(Firestore)에 저장된 자료를 삭제하지 말고** 아래 순서로 앱만 기기 전용 모드로 되돌립니다.

1. 필요한 기기에서 **설정 → 전체 백업 저장**으로 최신 JSON을 보관합니다.
2. `cloud-config.js`를 `window.ROLOG_FIREBASE = null`로 복원합니다.
3. 저장소 루트에서 `node assets.cjs`를 실행해 `sw.js` 자산 해시를 재생성하고 배포합니다.

[Firebase 웹 SDK](https://firebase.google.com/docs/web/alt-setup) · [Firestore 보안 규칙](https://firebase.google.com/docs/firestore/security/get-started) · [Firestore 트랜잭션](https://firebase.google.com/docs/firestore/manage-data/transactions)
