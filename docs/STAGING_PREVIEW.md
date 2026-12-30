# 공개 staging 화면 확인

`https://needu-staging.pages.dev/`의 준비 화면은 `closed` 안전모드입니다. 기본 서비스와 가입/로그인 입력을 공개하지 않습니다. `합성 자료로 화면 미리보기` 링크 또는 `/preview`에서 기관·리뷰 / 공모 정보 / 커뮤니티의 정적 화면 예시를 볼 수 있습니다.

미리보기는 `StagingPreview.tsx` 안의 명시적인 합성 자료만 표시합니다. 실제 기관·점수·공고가 아니며 검색/가입/글쓰기 기능을 구현한 데모가 아닙니다. 메뉴와 리뷰 예시 펼치기는 브라우저 내 상태만 사용합니다. AuthProvider, SDK, API, 입력폼, 영구저장, 외부 링크는 연결하지 않았습니다. 실제 서비스 기능 검증은 초대된 합성 계정의 DB/Auth/RLS 테스트와 구분합니다. production 일반 모드의 `/preview`에는 이 화면을 노출하지 않습니다.

검증: `npm run check` (build/8 unit), `npm run test:e2e` (기존 PC/모바일10), `npm run test:production` (일반 production2), `NEEDU_PAGES_CLOSED_TEST=true npm run test:production` (로컬 가상 Pages PC/모바일2: 준비→미리보기·세 메뉴·리뷰 펼치기·입력0·외부요청0·변경요청0·가로넘침0). 초기 모바일 검사에서 숨겨진 nav를 발견하여 CSS 우선순위를 수정하고 재검증했습니다.

배포는 기존 승인된 refactor/cloudflare-supabase 브랜치의 Cloudflare Git 연동을 사용하며 closed 설정을 변경하지 않습니다. 새 코드가 보이지 않으면 Dashboard의 해당 branch 빌드 commit/성공 여부를 확인합니다. 배포 스크립트가 Cloudflare 토큰/환경 변수를 새로 등록하거나 운영 도메인을 변경하지 않습니다.
