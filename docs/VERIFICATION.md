# 프론트 검증 기록

2026-12-25, Node22.24.0/npm10.9.9, Chromium(headless), 데스크톱1280x720 및 iPhone13 viewport390x844. 실제 휴대기기/Safari 검증은 아닙니다.

| 명령 | 결과 |
|---|---|
| `npm run check` | strict TypeScript + Vite production build + artifact 검사 + Vitest8 통과 |
| `npm run test:e2e` | PC5/모바일5 = 10 통과. 홈/니쥬챗 없음·종료 URL/가로 넘침, 검색 빈 결과·초기화·상세 탭, 로그인→리뷰→게시글 미리보기→댓글, 개인정보 포함 글 대기 상태, 관리자 접근 UI |
| `npm run test:production` | production artifact PC/모바일 진입점2 통과. 설정 누락 안내, 데모 제외, /chat 종료 화면, pageerror0·외부 요청0·가로 넘침0 |
| `npm audit` | 0 vulnerabilities(현재 lockfile/조회 시점) |
| `git diff --check` | 통과 |

보안 테스트는 외부 복귀 URL 거절, 오류 내부 정보 비노출, 종료 chat 링크 비활성, Markdown HTML·javascript URL·원격 tracking image 비실행을 검사합니다. production build는 demo identities·service_role marker가 없음을 추가 검사합니다. 이것이 임의 secret 전부를 탐지하는 도구는 아니므로 공개 VITE_ 변수만 넣어야 합니다.

E2E는 `VITE_LOCAL_DEMO=true` 개발 전용 합성 데이터이며 실제 Supabase에 접근하거나 회원 인증·발송을 수행하지 않습니다. 브라우저에서 localhost/127.0.0.1 외 요청을 차단했습니다. 실제 RLS 권한은 백엔드 PGlite 테스트에서 별도 검사했습니다. UI의 숨김 버튼만 보안으로 사용하지 않습니다.

생성 후 시각 확인한 화면은 `test-results/screenshots/home-desktop.png`, `home-mobile.png`입니다(로컬 생성물, Git 제외). 기존 로고·기관 탐색/커뮤니티 카드·모바일 단일 열·포커스·빈 상태를 확인했습니다. 자동 전체 접근성 audit나 시각 회귀 기준선/실제 screen reader 테스트는 아직 없습니다.

실제 Supabase Auth/OAuth/PKCE 메일 확인·복구/전화 OTP·업로드·signed URLs·Cron·Turnstile, Cloudflare _headers/_redirects·Preview·운영 API 연결/cold start/부하는 미검증입니다. build 성공을 운영 준비 완료로 해석하지 마세요. 백엔드 docs/VERIFICATION.md의 출시 차단 조건을 먼저 해소해야 합니다. 운영 push/배포·실제 메일/SMS·데이터 이관·클라우드 설정 변경은 수행하지 않았습니다.

구현 커밋 `439ae2e`, backend 동반 구현 `39bb322`, 브랜치 `refactor/cloudflare-supabase`. 이후 문서 커밋 별도. 원본 main `c61ca8fa1711614be2f374b8eab7bb89e8959e57` 보존.
