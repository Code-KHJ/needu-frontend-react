# B안 디자인 마감과 지정 staging 배포

PM 검토를 반영한 최종 마감입니다. B안 구조·모바일 크기·실제 서비스 공통 컴포넌트·합성 데이터 경계를 유지합니다.

- 1440px PC에서 본문15px, 기관명/게시글/공모 제목16px, 탭15px, 보조13px로 읽기 계층을 조정했습니다.
- 기관 검색 결과는 PC1100px 이상에서 두 열의 행 목록입니다. 평점이 전체1120px 폭 반대편으로 멀어지지 않으며, 중간 폭/모바일은 기존 단일 열입니다.
- 상세 평점은 PC에서 고정 라벨·가변 meter·고정 수치의 2열 비교 구조로 정렬합니다. 모바일의 기존 밀도는 유지합니다.
- 홈 검색에 브랜드 강조를 모으고, 검은 구분선은 중립1px로 약화했습니다. 사이드 커뮤니티/공모 전체에만 매우 옅은 중립 배경과4px 반경을 주었습니다. 큰 히어로·장식 카드·아이콘 그리드는 없습니다.

## 지정 Pages 이외의 자동 배포 제한

동일 Git 저장소에는 `needu-staging` 외 `needu-frontend-react` Pages 연결도 있었습니다. 이번 승인 범위가 지정 프로젝트뿐이므로 계정 설정/연결을 변경하지 않고 build의 첫 단계 `scripts/check-pages-target.mjs`에서 차단합니다.

[Cloudflare 공식 build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/)의 CF_PAGES=1, CF_PAGES_BRANCH, CF_PAGES_URL을 확인합니다. Pages에서는 정확한 refactor/cloudflare-supabase 브랜치와 needu-staging.pages.dev 및 그 배포 하위 도메인만 허용합니다. 다른 프로젝트/브랜치/불명확한 값은 Vite/타입 빌드 전 nonzero로 종료합니다. 공식 문서상 nonzero build는 asset upload 성공으로 처리하지 않습니다. 로컬/GitHub 검증은 Pages 변수가 없으면 네트워크 없이 수행합니다. 이 검사는 환경변수 기반 실행 제한이며 Cloudflare 계정의 접근제어/정책을 대신하지 않습니다.

미래 운영 배포는 별도 승인/타깃 설계 전 이 코드로 허용하지 않습니다. 다른 프로젝트의 자동 build check가 실패하면 지정 타깃 가드 때문인지 먼저 확인하며, 통과시키려고 대상을 넓히지 않습니다.

## 검증과 캡처

`npm run check` (build/41 unit·security·target gate), `npm run test:e2e` (PC/모바일 합성 회원10), 일반/closed `test:production` 각2, `npm run test:preview` (3레이아웃×14상태, 자동WCAG 위반0, 외부/쓰기/민감 입력/저장0)로 검증했습니다. 코드와 문서의 알려진 기능 공백·원격 Auth/DB/RLS/실기기 미검증을 완료로 바꾸지 않습니다.

캡처 폴더: `~/.local/share/needu-staging/ui-finish/`

- before-local: PM이 검토했던 B안(d3c0721) 캡처
- before-deployed: 이전 공개9ee6a73 첫 화면
- local: 이번 마감판 PC/모바일/320px 전체 및 첫 화면
- live: 지정 Pages 배포 후 같은 여정 재검증 캡처 (배포 결과는 별도 보고)

배포는 승인된 origin의 refactor 브랜치에 normal push만 수행합니다. main/AWS/DB/DNS/실제 회원/메일/SMS/요금제는 변경하지 않습니다. 새 클라우드 자격증명이나 비밀값을 읽거나 요구하지 않습니다.
