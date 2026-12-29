# Cloudflare Pages Git 연동: 안전한 첫 staging 배포

기존 운영용 Pages/DNS/AWS를 바꾸지 않고 **새 staging 프로젝트**에 연결합니다. Direct Upload 대신 사용자가 Cloudflare Dashboard에서 GitHub 연동을 수행합니다. 이 가이드 작성만으로 프로젝트 생성/배포가 완료된 것은 아닙니다.

## Dashboard 입력값

| 항목 | 값 |
|---|---|
| GitHub repository | `Code-KHJ/needu-frontend-react` |
| Production branch | **`refactor/cloudflare-supabase`** |
| Preview branches | 처음에는 비활성. main/다른branch를 자동build하지 않음 |
| Framework | Vite |
| Root directory | 저장소 root |
| Build | `npm run build` |
| Output | `dist` |
| Node environment variable | `NODE_VERSION=22` |
| 첫 공개상태 | `VITE_STAGING_MODE=closed` |
| 공개 Supabase URL | `VITE_SUPABASE_URL=https://<새 staging ref>.supabase.co` |
| 공개 Supabase key | `VITE_SUPABASE_ANON_KEY=<같은 staging의 anon/publishable key>` |
| demo | `VITE_LOCAL_DEMO=false` |

`VITE_`는 모두 브라우저에 공개됩니다. **service-role/PAT/DB암호/Resend/SMS/JOB_SECRET을 넣지 않습니다.** 공개키를 아직 준비하지 않았으면 첫 closed 배포에서는 URL/key를 비워도 됩니다. 기존 root `.env`는 Vite가 읽지 않으며 Dashboard의 process환경값은 정상 적용됩니다.

1. Cloudflare의 Free 상태·현재사용량/권한을 직접 확인합니다. 카드/유료전환/새약관동의가 필요하면 중단합니다.
2. 새 Pages 프로젝트를 생성하고 GitHub 저장소 접근범위는 필요한 저장소만 선택합니다. 기존 연결이나 다른프로젝트를 변경하지 않습니다.
3. **첫 Save and Deploy 이전에 branch를 위 refactor로 바꾸고 closed 값을 입력합니다.** main을 선택하면 보존된 과거코드를 새 공개주소로 배포할 수 있습니다. preview도 다른branch의과거코드를 배포하지 않게 끕니다.
4. 처음 공개된 기본 `pages.dev`와 모든 preview주소는 입력폼 없는 **NEEDU 테스트 환경 준비 중** 화면이어야 합니다. closed 모드에서는 Supabase client를 만들지 않고 AuthProvider도 마운트하지 않습니다. `/signup`, `/find/pw`, `/subscribe`, `/chat`도 서비스입력을 받지 않습니다. mode값오타도 closed로 처리합니다.
5. 주소를 backend의 `NEEDU_STAGING_ORIGIN`과 새 Supabase Site URL/redirect/Edge허용origin에 정확히 사용합니다. backend 저장소 `docs/GITHUB_STAGING.md` 순서로 signup·OAuth·SMS·Email no-send/서버초대allowlist를 먼저 준비합니다.
6. 원격 RLS/Auth/Storage/CORS·외부발송차단과 초대계정만접근을 검증한 뒤에만 `VITE_STAGING_MODE=invited`로 바꿉니다. 이때도 signup/복구/OAuth/구독은 UI/API에서 비활성입니다. 서버가 보안경계이며 client flag는 이를 대체하지 않습니다. 실제사용자정보를 넣지 않습니다. 기본 phone_required는 유지되어 실OTP가없는 글쓰기시험은 막힐 수 있으며 임의로완화하지 않습니다.

## 접근 제한과 무료 한도

[Pages Preview 문서](https://developers.cloudflare.com/pages/configuration/preview-deployments/)의 Access 설정은 기본적으로 preview만 보호하며 기본 `<project>.pages.dev`와 custom domain은 별도입니다. 무작위URL/noindex를 접근제한으로 간주하지 않습니다. 새프로젝트에서 무료 Access가 가능하면 설정하고 기본URL까지비인가차단을확인합니다. 카드/추가약관이필요하면진행하지않고closed를유지합니다. [Zero Trust Free](https://www.cloudflare.com/plans/zero-trust-services/)는50사용자요금표가있으나 실제계정의활성화조건은미확인입니다.

[Pages Free 한도](https://developers.cloudflare.com/pages/platform/limits/)는 월500build·2만파일·파일25MiB입니다. Git push가 자동build/배포를유발하므로 현재는새브랜치/새staging프로젝트만연결해야합니다. Pages Functions는쓰지않으며유료binding/새외부서비스를추가하지않습니다. [Supabase Free](https://supabase.com/pricing)는500MB DB/1GBStorage·일반전송5GB와cached5GB별도·비활동1주휴면입니다. 실제잔여슬롯과계정요금은사용자가Dashboard에서확인해야하며무료가용성을보장하지않습니다.

## 추가 검증과 현재 한계

- 로컬 `npm run check`: TypeScript/build/보안8 통과. 일반 demo PC/모바일10 및 일반production smoke2 통과.
- `VITE_STAGING_MODE=closed npm run build` 후 `NEEDU_STAGING_CLOSED_TEST=true npm run test:production`: PC/모바일2 통과, 입력폼0/외부요청0/pageerror0. URL/key설정 여부와무관하게closed경로를유지하도록구현했습니다.
- `.github/workflows/check.yml`에 해당새브랜치push CI만추가했습니다. Cloudflare배포API/토큰은workflow에없고Git연동은사용자가합니다. main/AWS/기존remoteURL변경없음.
- 원격GitHub CI·Cloudflare/Supabase클라우드·초대모드실로그인/권한·실제Safari/모바일기기는아직검증하지않았습니다. local또는build성공을실제배포완료로표시하지않습니다.

현재push인증상태와최종커밋/remoteHEAD/CI상태는최종보고를따릅니다. GitHub Secrets에Supabase키를넣는것과맥미니GitHub push인증은별개입니다. 인증이없으면새원격branch도생성하지않습니다.

안전장치: production의 `*.pages.dev`에서 mode를 누락해도 기본 closed로 처리합니다. `invited`만 명시적 초대모드로 열리고 오타는닫힙니다. localhost/custom domain의기존기본동작은유지하며 custom domain staging은closed변수를반드시지정해야합니다. 가상pages.dev origin을localhost artifact에만 매핑한PC/모바일2시험으로 누락시입력0/외부요청0도확인했습니다. 실제Cloudflare접속시험은아닙니다.

## GitHub 연결 준비 완료 기록

사용자의GitHub인증후이새브랜치가원본커밋`ae75a97`그대로origin에일반push됐습니다. [실제GitHub CI](https://github.com/Code-KHJ/needu-frontend-react/actions/runs/52555972070)의build/보안8·PC/모바일E2E10·production smoke2가통과했습니다. 이문서는그성공상태만추가한후속커밋입니다. 이제위Dashboard설정으로새Pages프로젝트에연결할수있습니다. 실제Cloudflare/Supabase자원·URL·무료슬롯·cloud로그인/권한검증은아직미실행이며GitHub CI성공과구분합니다. 기존main/AWS/DNS/실제자료/외부발송은변경하지않았습니다.
