# ROLog 0.10.0 · GitHub Pages & PWA

기존 0.9.9의 R2 데이터와 기능을 담은 설치형 웹앱입니다. 배포 서버나 빌드 과정 없이 사용합니다.

## 처음 배포할 때

1. 기존 앱 설정에서 전체 백업을 저장합니다. 이 개인 JSON은 GitHub에 올리지 마세요.
2. https://github.com/new 에서 ROLog 저장소를 만듭니다. 무료 공개 저장소를 선택하면 앱과 자료가 공개됩니다. 공개할 수 있는 자료만 배포하세요.
3. ZIP을 PC에서 풉니다. GitHub 저장소에서 Upload files를 열고 index.html이 있는 폴더의 내용 전체를 드래그합니다. ocr 폴더도 그대로 포함하세요. ZIP 자체를 올리거나 상위 폴더로 한 번 더 감싸지 마세요.
4. Commit changes 후 main 브랜치 최상단에 index.html과 sw.js가 있는지 확인합니다.
5. Settings → Pages → Build and deployment → Deploy from a branch → main → / (root) → Save를 선택합니다.
6. 배포 완료 후 Visit site로 열고 휴대폰에서도 같은 HTTPS 주소를 엽니다. 일반적인 주소는 https://계정명.github.io/ROLog/ 입니다.

## 휴대폰 설치

- iPhone은 Safari에서 공유 → 홈 화면에 추가 → 웹 앱으로 열기 → 추가를 선택합니다.
- Android는 Chrome에서 앱의 설정 → 홈 화면에 설치를 누릅니다. 버튼이 보이지 않으면 Chrome 메뉴에서 홈 화면에 추가 또는 앱 설치를 선택합니다.
- 홈 화면 아이콘으로 실행하고 설정의 오프라인 사용 가능 표시를 확인합니다. 첫 접속에는 인터넷 연결이 필요합니다.
- 설정 → 백업 복원에서 기존 JSON을 선택합니다. 현재 기록이 교체되므로 먼저 백업하세요. 개인 기록은 기기별 브라우저 저장소에 보관합니다. 기기 간 동기화는 지원하지 않습니다. 브라우저 데이터 삭제 전이나 앱 제거 전에는 백업하세요.
- 외부 지도와 공략 원문은 인터넷이 필요합니다. 로컬 파일을 더블클릭하면 설치와 오프라인 캐시를 사용할 수 없습니다.

## 업데이트

새 버전 파일을 같은 저장소 경로에 반영하고 설정 → 업데이트 확인 → 새 버전 적용을 누릅니다. 직접 수정하는 경우 sw.js의 버전 문자열을 매번 올리고 새 정적 파일도 files 목록에 넣으세요. DB는 내장 R2이며 예약 조사 결과의 자동 배포는 포함하지 않습니다.

[GitHub Pages 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
