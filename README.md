# NEEDU · Cloudflare Pages frontend

React/Vite + Supabase SDK로 재구성한 로컬 기능 브랜치입니다. 기존 main/운영 서비스는 보존했습니다. 이전 React 구현은 `legacy/`에서 비교할 수 있고 새 빌드에 포함되지 않습니다.

```sh
npm ci
npm run check
npm run test:e2e
npm run test:production
npm run dev
```

Node22.12 이상. Playwright 최초 실행 전 `npx playwright install chromium`이 필요합니다. E2E는 로컬 합성 모드와 PC/모바일 Chromium으로 수행하며 외부 요청을 차단합니다. demo는 실제 Auth 검증이 아닙니다. 별도 `npm run test:integration`은 backend LOCAL_INTEGRATION.md의 native stack/fixture 실행 후 실제 GoTrue·Mailpit·Storage·Edge/OTP와 PC·모바일 여정을 검증합니다. 외부 provider는 합성응답이며 실메일/SMS는 보내지 않습니다. `npm run test:pages`는 로그인/배포 없이 local Wrangler에서 production artifact·헤더/라우팅을 검사합니다.

실제 로컬 연결은 `mkdir -p config/local` 후 `.env.example`을 `config/local/.env.local`로 복사한 뒤 **로컬** publishable URL/key를 입력합니다. 기존 루트 `.env`는 Vite가 읽지 않습니다. `VITE_`는 공개 값이며 service-role 키는 절대 넣지 않습니다. 설정이 없으면 서비스 준비 안내/오류 상태를 표시합니다. 합성 화면 확인은 `VITE_LOCAL_DEMO=true npm run dev`로 가능하고 production 빌드에는 포함되지 않습니다. build 단계에 demo identity/service_role marker 검사도 있습니다.

## 화면과 흐름
기관 검색/필터/상세/근무·실습 리뷰, 공모 정보, 커뮤니티/댓글/채택/공감/신고/작성, 회원 인증/프로필/알림/포인트, 관리자 검수·운영, 구독 확인·취소를 제공합니다. 니쥬챗 메뉴/홈 연결은 제거하고 이전 URL은 종료 안내로 연결합니다. 게시글은 안전한 Markdown/첨부파일, 임시 저장·미리보기, 한국어 로딩·빈 상태·재시도·모바일 레이아웃을 제공합니다.

[Pages 설정](docs/DEPLOYMENT.md), [검증 기록](docs/VERIFICATION.md), [최초 인벤토리](docs/IMPLEMENTATION.md)를 참고하세요. 백엔드 저장소의 docs/PRODUCT_MAPPING.md, DEPLOYMENT.md, DATA_MIGRATION.md, SECURITY_API.md에 기능 변경·인증·이관·출시 조건이 있습니다.

운영 push/배포/DNS/Cloudflare 또는 Supabase 설정 변경은 이번에 하지 않았습니다.

새 staging의 GitHub/Cloudflare 연결은 [GITHUB_STAGING](docs/GITHUB_STAGING.md)을 따르세요. 첫배포는 `VITE_STAGING_MODE=closed`로 입력/가입/API연결을 막고, 서버권한/발송차단을 확인한 뒤 초대전용으로 전환합니다. 원격 push/CI/배포 여부는 최신 작업보고를 따릅니다.
