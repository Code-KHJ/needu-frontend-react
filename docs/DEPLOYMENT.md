# Cloudflare Pages 구성 준비

실행한 배포가 아니라 이후 별도 승인 시의 구성 안내입니다. `wrangler.toml`은 정적 빌드 출력/호환 날짜만 정의하며 토큰·서비스 binding·자동 배포는 없습니다.

| 항목 | 값 |
|---|---|
| Framework | Vite/React |
| Node | 22.12 이상, 검증22.24.0 |
| Install | npm ci |
| Build | npm run build |
| Output | dist |
| 서버/API | 별도 Pages Functions 없음, Supabase SDK/RPC |
| 공개 환경 | VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_TURNSTILE_SITE_KEY |
| production 합성 모드 | false, Vite DEV 조건으로 제거 + artifact 검사 |

Git 연동을 시작하면 push가 배포로 이어질 수 있으므로 운영 프로젝트/브랜치 연결은 사용자가 승인한 뒤 수행합니다. Preview는 테스트 Supabase와 연결하고 운영 Auth/데이터를 공유하지 않습니다. 공개 키는 RLS/RPC와 함께 안전하지만 service-role/Resend/SMS/JOB_SECRET을 넣으면 안 됩니다. 로컬 Wrangler CLI만 격리 실행했습니다. 원격 리소스 생성/결제/환경 값 적용은 실행하지 않았습니다.

`public/_redirects`는 chat 별칭302와 SPA fallback을 포함합니다. `public/_headers`는 CSP/nosniff/프레임 차단을 포함합니다. Supabase 커스텀 도메인으로 바꿀 경우 CSP connect/img origin도 함께 검토합니다. Vite dev server와 구분해 `npm run test:pages`의 실제 local Wrangler에서 production CSP/헤더·chat302·JS asset/SPA·PC/모바일을 검증했습니다. 원격Preview/CDN·도메인의 직접URL 새로고침/404/OAuth·메일복귀는 별도승인 후 확인해야 합니다.

Auth Site URL/redirect allowlist에 정확한 origin의 `/auth/callback`, `/auth/confirm`, `/auth/recovery`, `/reset/password`를 등록합니다. Google/Kakao 동의 및 기존 계정 연결, Resend SMTP·도메인 검증, SMS Hook 및 필수 전화 정책은 백엔드 docs/DEPLOYMENT.md 순서대로 검증해야 합니다. 니쥬챗 외 외부 문의/약관 링크는 기존 값을 유지했으나 현행 정책·개인정보 국외 이전/처리자 안내는 출시 전 업데이트 필요합니다.

완료 조건은 비회원 검색/잠금 리뷰, 가입·메일 확인·전화 인증·OAuth·복구, 본인/타인 권한, 게시·검수·관리자·첨부파일, PC/모바일 키보드, 크롤러/누락/발송 장애와 복원입니다. Pages Free 한도/휴면/메일·SMS 비용은 백엔드 운영 문서를 따릅니다. Cloudflare 배포 artifact와 커밋은 별도 보관하고 롤백 시 DB 쓰기 이후의 재조정 계획도 확인합니다.

## GitHub 연동 staging 전환

사용자 승인에 따라 새 `refactor/cloudflare-supabase` 브랜치만 원격에 올리고 Pages는 사용자가 Git 연동합니다. 최신 순서·정확한 Dashboard 환경 변수·첫 closed 공개화면·preview/main 제외는 [GITHUB_STAGING](GITHUB_STAGING.md)을 우선합니다. 기존 Direct Upload 관련 설명은 로컬 Wrangler 시험 기록이며 이번 실제 연결 방식이 아닙니다.
