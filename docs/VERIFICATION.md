# 프론트 검증 기록

2026-12-28, Node22.24.0/npm10.9.9, Chromium headless PC1280x720 및 iPhone13 viewport390x844. 실제 iOS/Safari 기기 시험은 아닙니다. 기존1차 demo 중심 검증에 **실제 로컬 Supabase full stack와 local Wrangler Pages**를 추가했습니다.

| 명령 | 결과 |
|---|---|
| `npm run check` | strict TypeScript + production build/artifact 검사 + 보안8테스트 통과 |
| `npm run test:e2e` | 합성demo PC5/모바일5 =10 통과. 홈/니쥬챗종료/검색·빈상태·리뷰·글·댓글·검수·관리자 |
| `npm run test:integration` | **실제 로컬 Supabase PC3/모바일3 =6 통과**. catalog/login/review/PNG upload/signed attachment/Markdown/comment/foreign-edit거절,회원/관리자검색·기관수정,가입→Mailpit→PKCE→약관→필수전화→서명Hook/서버OTP→avatar→복구/새암호로그인 |
| `npm run test:production` | production artifact PC/모바일2 통과. 설정누락 안내/demo제외/chat종료/pageerror0·외부요청0·가로넘침0 |
| `npm run test:pages` | actual Wrangler Pages dev PC/모바일2·HTTP검사 통과. CSP/nosniff/frame-ancestors·JS MIME·chat302·SPA |
| `npm audit` | active lockfile 0 vulnerabilities |
| `git diff --check` | 통과 |

`playwright.integration.config.ts`는 합성 stack이 생성한 Git밖 fixture만 읽고 loopback/DEV_DEMO=false를 강제합니다. 기존 root `.env`는 Vite가 읽지 않습니다. 브라우저 외부요청은 차단합니다. GoTrue/Mailpit/PostgREST/Storage/Edge는 실제 실행하고 SMS/Resend/CAPTCHA/외부검수/사이트응답만 loopback fixture입니다. 실제외부메일/SMS0·운영자료0입니다. backend의 LOCAL_INTEGRATION.md 순서로 실행하며 core가 browser fixture를 생성해야 합니다. 일반 demo CI는 live suite를 포함하지 않습니다.

Pages wrapper는 dist와 wrangler.toml만 임시폴더에 복사하고 HOME을 보존하면서 XDG config/cache를 분리합니다. 기존 ~/.wrangler가 있으면 읽지 않고 거절하며 login/deploy하지 않습니다. **실제Cloudflare CDN·도메인·리소스변경 검증은 아닙니다.** `_headers/_redirects`는 local Wrangler에서 실제 HTTP로 확인했습니다.

보안8개는 외부복귀URL 거절/오류내부정보 비노출/chat링크비활성/Markdown HTML·javascript URL·원격 tracking image 비실행을 확인합니다. production artifact는 demo identity/service_role marker가 없음을 검사하지만 임의비밀 전체탐지 도구는 아닙니다. 공개 VITE_ 값만 넣으세요. 서버권한은 backend RLS/Auth 실제 테스트로 별도 검증합니다.

## 추가 수정과 화면

인증 refresh 경합으로 로그인 직후 되돌아가거나 폼이 해제되는 문제를 수정했습니다. 필수전화 미인증은 마이페이지 인증을 안내합니다. 관리자 회원검색/각목록페이지/기관검색·수정, 본인 포인트·알림 및 공개프로필 글/댓글페이지를 보완했습니다. 타인 편집 URL은 명확한 한국어 권한안내를 표시합니다. 미동의 avatar는 공개하지 않고 자기프로필 업로드/표시를 제공합니다.

Markdown을 lazy chunk로 분리해 초기JS501.96KB에서339.92KB(gzip104.45KB)로 줄였습니다. 별도Markdown163.21KB(gzip48.59KB)이며 fallback은 escaped plaintext입니다. 기존로고/정보구조·과하지 않은 반응형을 유지했습니다. screenshots는 로컬 `test-results/screenshots/`의 home 및 live-discussion PC/모바일이며 Git에서 제외합니다. live-discussion PC/모바일의 실제 스크린샷을 열어 메뉴·첨부·댓글·본문·한 열 레이아웃과 넘침 없음을 확인했습니다. 통합report는 로컬 전용이며 토큰/합성계정 정보를 공유하지 않습니다.

## 출시 전 남은 항목

실제OAuth 공급자동의·계정연결/실메일·SMS·Turnstile·Cloudflare Preview/운영Auth redirect·CORS/CDN/cold start·부하/휴면·실제iOS/Safari/접근성audit는 미검증입니다. 운영스키마/파일109개·정책/보존·탈퇴실행/백업책임·SMS예산 등의 backend 출시조건을 먼저 해소해야 합니다. 운영push/배포/실이관/클라우드설정변경을 하지 않았으며 현재 운영배포는 보류입니다.

양쪽 브랜치 `refactor/cloudflare-supabase`. frontend 원본 main `c61ca8fa1711614be2f374b8eab7bb89e8959e57` 보존. 2차 검증 요약은 backend `docs/validation/phase2.json`에 있습니다.

2차 코드커밋: `b80c04b`(인증/회원·관리자/UX), `48af4bc`(실Supabase/Pages검증). backend 동반 `6d82692`, `2b9f5c5`, `6d66215`; 문서커밋 별도. 로컬 검증서버는 종료했습니다.
