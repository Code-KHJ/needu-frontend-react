> 후속 로컬 리디자인은 [UI_REDESIGN_LOCAL_REVIEW.md](UI_REDESIGN_LOCAL_REVIEW.md)를 우선합니다. 아래는 9ee6a73 배포 시점의 비교 기록이며 후속 로컬 결과는 아직 배포하지 않았습니다.

# 프론트 품질 재검토와 실제 화면 통합

## 판단과 코드 근거

사용자 지적은 타당합니다. 기존 `/preview`는 `StagingPreview.tsx`에 만든 정적 카드 페이지였습니다. 실제 `Home.tsx`와 `App.tsx`의 Home/Shell, `Catalog.tsx`의 검색·상세·리뷰, `Community.tsx`의 글·댓글·공모 컴포넌트를 사용하지 않았습니다. 메뉴 버튼 세 개와 카드 두 개를 보는 것은 프론트 전체의 구현/디자인 검토가 아니었습니다. 당시 PC/모바일 무오류 검사는 안전성·렌더링 확인이었으며 제품 완성도 검증으로 확대해석할 수 없습니다.

이번에는 별도 `StagingPreview.tsx`를 삭제했습니다. `/preview/*`는 **같은 Shell/Home/Page/Catalog/InstitutionDetail/ReviewCard/Community/PostDetail/Grants**를 렌더링합니다. Router basename만 `/preview`로 고정합니다. 디자인 수정도 이 공통 컴포넌트와 공통 CSS에 적용되어 초대된 실제 연결 화면에도 반영됩니다. `/preview`를 위한 별도 홈/기관/게시판 디자인 복사본은 없습니다.

기준: main `c61ca8fa1711614be2f374b8eab7bb89e8959e57`. main의 `src` tree와 보존된 `legacy/src` tree는 동일한 `75ef210212faed6737b7eb4031328d85185df2e9`였습니다. 운영 서버/회원/DB에는 접근하지 않았고, 기존 운영본의 실제 렌더링·버전은 확인하지 않았습니다. 변경 전 공개 preview와 변경 후 공통 화면의 PC/모바일 스크린샷을 별도 보관합니다.

## 기능·여정 대조

| 기존 코드/여정 | 신규 실제 코드와 현재 상태 |
|---|---|
| `legacy/src/pages/common/Home.tsx`: 기관/전현직·실습 리뷰, 자유글/질문, 배너 | `Home.tsx`: 기관, 최신 전현직·실습 경험, 동료 이야기, 공모를 실제 read 경로로 연결. 의미 없는 자동 슬라이더 대신 정적 탐색 구조. 기존 인기기관의 별도 집계 방식은 신규 리뷰 수 정렬과 동일하지 않음 |
| `legacy/src/components/header/Header.tsx`: 전현직/실습·커뮤니티·레터·소개 | Shell과 빠른 탐색에 보존. 소개 `/about` 복구. 레터는 서비스 컴포넌트 유지하되 staging에서 비활성. 니쥬챗 메뉴/홈 진입은 계속 제외 |
| `legacy/src/pages/review/SearchWorking.tsx`, `SearchTraining.tsx` | Catalog: 이름/지역/종류/최소 평점/태그/실습비·인원·기간, URL 상태, 초기화, 빈 상태, 페이지. 이번에 평점/리뷰 수 정렬 UI 추가. **기존 복수 별점 구간·숫자 ID 복수 태그와 동일하지 않음** |
| `legacy/src/pages/review/DetailWorking.tsx`, `DetailTraining.tsx` | InstitutionDetail + 종류 탭 + ReviewCard/세부 평점/잠긴 상세 리뷰. 게스트 미리보기도 실제 잠금 컴포넌트 사용. 비공개 경력/리뷰 상세 권한은 완화하지 않음 |
| `legacy/src/pages/review/Write*.tsx`, `Edit*.tsx` | ReviewEditor 실제 작성/수정 폼 유지. 로컬 합성 로그인 여정으로 검증. 공개 preview에서는 폼을 마운트하지 않음. 옛 작성 URL 연결 복구. 옛 리뷰 수정은 임의 UUID를 만들지 않고 내 리뷰로 연결 |
| `legacy/src/pages/community/Community.tsx`, `SearchPost.tsx` | Community: 자유/질문 구분, 검색, 미답변, 페이지. 이번에 URL 뒤로가기와 체크 상태 동기화 보정. **기존 숫자 주제·좋아요/조회순 정렬은 현재 RPC에 미구현**. 옛 URL은 검색어·페이지·게시판 보존, 미지원 조건 안내 |
| `legacy/src/pages/community/ViewPost.tsx`, Write/Edit | PostDetail/댓글·답글·채택·신고·추천과 PostEditor 유지. 읽기는 공통 공개 preview, 쓰기는 로컬 합성 회원 테스트. 실제 원격 회원 쓰기는 아직 검증 전 |
| 기존 공모 게시물/수집 경로 | Grants 공통 목록·검색·날짜·출처·원문. Home에서 공모 검색 연결 추가. preview 원문은 비활성. 원문 전체 본문/첨부가 신규 공모 모델에 없으므로 완전 복원으로 표시하지 않음 |
| `legacy/src/pages/mypage/*` | Account: 프로필·내 리뷰·내 이야기·경력/포인트/알림 유지. 옛 `/mypage/info/free/question/working/training` 진입을 대응 탭으로 복구. 공개 preview에서는 비공개 기능 안내 |
| `legacy/src/pages/login`, signup, findIdPw | AuthPages 유지. 실제 OAuth/메일/전화는 staging 연결 검증 미완. 공개 preview에 입력폼 노출 없음 |
| `legacy/src/pages/notice/*`, Users | 공지 Community/PostDetail, 공개 프로필, Admin 유지. 옛 공지 목록 URL 복구. 관리자/탈퇴 보존 정책은 별도 출시 조건 |
| 니쥬챗 | 메뉴 없음, 직접 `/chat` 등은 종료 안내. 과거 메시지/관련 DB 삭제 없음 |

위 표는 소스 대조입니다. 모든 기능의 운영 동등성·실제 원격 통합 완료를 뜻하지 않습니다. 특히 복수 필터/인기·조회 정렬, 옛 숫자 ID 매핑, 공모 원문 이관 범위는 출시 전 제품 정책·백엔드 보완이 필요합니다. 임의로 현재 값과 같다고 간주하거나 운영 데이터를 조회하지 않습니다.

## 디자인 적용

기존 NeedU 로고를 유지하고 남색 텍스트·보라색 강조·중립 배경으로 정리했습니다. 검색 중심 홈, 종류별 빠른 탐색, 기관 카드의 지역/평점/리뷰 수 계층, 최신 리뷰와 공모/커뮤니티 정보 밀도, 상세 평점 meter, 게시글 메타데이터, 모바일 메뉴/320px 좁은 화면, 키보드 포커스/줄바꿈/빈 상태를 같은 컴포넌트에 적용했습니다. 외부 폰트·이미지·분석 서비스를 추가하지 않았습니다.

`@axe-core/playwright`로 공통 preview의 주요 화면에 WCAG 2 A/AA·2.1 AA 자동 검사를 추가했습니다. 자동 검사는 스크린리더·실기기·사용자 평가를 대체하지 않습니다.

## 공개 preview 경계

- `staging.ts`: closed이고 `/preview` 하위일 때만 preview. 그 외 공개 주소는 closed 유지.
- `api.ts`: preview에서는 SDK를 생성하지 않고 `preview-data.ts`의 명시적 합성 자료만 읽음. 읽은 자료는 복사본. Auth/저장/업로드/서명 URL/구독은 전부 거절.
- `PreviewBoundary.tsx`: 읽기 경로 allowlist 외에는 회원 기능 안내만 표시. 로그인/작성/파일/관리자/Auth callback 폼은 마운트하지 않음. 가짜 로그인·전화 인증·관리자 권한 생성 없음.
- 검색어는 주소와 메모리에서만 사용. 민감 입력·브라우저 저장·외부 링크·원문 연결·실제 API 요청 없음. 합성 자료에는 실제 인물/기관 평가/주소/계정 키 없음.
- `demo.ts`의 로컬 쓰기 데모와 public preview는 별개. DEV 전용 로그인 계정/비밀번호는 production artifact 검사에서 계속 금지.

## 검증 명령

`npm run check`, `npm run test:e2e`, `npm run test:production`, `NEEDU_PAGES_CLOSED_TEST=true npm run test:production`, `npm run test:preview`.

실제 지정 Pages 배포 후 `NEEDU_PREVIEW_ORIGIN=https://needu-staging.pages.dev npm run test:preview`로 동일 여정을 재검증합니다. 이 명령은 다른 origin을 거절하고 GET/HEAD 외 요청·외부 요청은 차단하며, private 사용자 영역에 스크린샷/결과를 보관합니다. 버전별 최종 결과와 CI 링크는 작업 보고에 명시합니다. 실제 Supabase Hook/DB/Storage/RLS/Auth/원격 회원 쓰기는 이 프론트 검증 결과에 포함하지 않습니다.
