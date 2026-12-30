import Home from "./Home";
import { staging, stagingClosed, previewEnabled } from "./staging";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { api, configured } from "./api";
import { demoEnabled } from "./demo";
import { AuthProvider, useAuth, useData, useTask } from "./hooks";
import type { Post } from "./types";
import { Page, AsyncState, Feedback, Avatar, Pagination, Icon } from "./ui";
import { legacyDestination } from "./legacy-links";
import { previewRouteAllowed, PreviewRestricted } from "./PreviewBoundary";
import { AuthPage, AuthCallback } from "./AuthPages";
import { Catalog, InstitutionDetail, ReviewEditor } from "./Catalog";
import {
  Community,
  PostCard,
  PostDetail,
  PostEditor,
  Grants,
} from "./Community";
import { Account, Admin, Subscribe, InstitutionRequest } from "./Account";
function PublicProfile() {
  const { nickname } = useParams();
  const [params, setParams] = useSearchParams();
  const postPage = Math.max(1, Number(params.get("post_page")) || 1),
    commentPage = Math.max(1, Number(params.get("comment_page")) || 1);
  const profile = useData<{
    nickname: string;
    points: number;
    avatar_path: string | null;
  }>("public_profile", { nickname });
  const posts = useData<Post[]>("posts", { nickname, page: postPage });
  const comments = useData<
    { id: string; post_id: string; title: string; body: string }[]
  >("public_comments", { nickname, page: commentPage });
  return (
    <Page title={`${nickname}님의 공개 활동`}>
      <AsyncState {...profile} empty={!profile.data}>
        <section className="panel">
          <Avatar
            path={profile.data?.avatar_path}
            nickname={profile.data?.nickname ?? nickname ?? "회원"}
          />
          <h2>{profile.data?.nickname}</h2>
          <p>활동 포인트 {profile.data?.points ?? 0}점</p>
          <p className="hint">
            이메일·연락처·근무 기간·익명 리뷰 작성자는 공개하지 않습니다.
          </p>
        </section>
      </AsyncState>
      <h2 className="section-title">공개 이야기</h2>
      <AsyncState {...posts} empty={posts.data?.length === 0}>
        <div className="stack">
          {posts.data?.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      </AsyncState>
      <Pagination
        label="공개 이야기 페이지"
        page={postPage}
        hasNext={(posts.data?.length ?? 0) >= 20}
        onPage={(n) =>
          setParams({ post_page: String(n), comment_page: String(commentPage) })
        }
      />
      <h2 className="section-title">공개 댓글</h2>
      <AsyncState {...comments} empty={comments.data?.length === 0}>
        <div className="stack">
          {comments.data?.map((c) => (
            <Link className="panel" key={c.id} to={`/community/${c.post_id}`}>
              <strong>{c.title}</strong>
              <p>{c.body}</p>
            </Link>
          ))}
        </div>
      </AsyncState>
      <Pagination
        label="공개 댓글 페이지"
        page={commentPage}
        hasNext={(comments.data?.length ?? 0) >= 20}
        onPage={(n) =>
          setParams({ post_page: String(postPage), comment_page: String(n) })
        }
      />
    </Page>
  );
}
function Legacy() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const name = params.get("name");
  const oldId = location.pathname.match(
    /\/(?:free|question|notice)\/(?:edit\/)?(\d+)$/,
  )?.[1];
  const state = useData<{ id: string | number } | null>(
    "legacy",
    name
      ? { resource: "institution", name }
      : {
          resource: "post",
          id: oldId,
          entity: location.pathname.startsWith("/notice")
            ? "notice"
            : "community_post",
        },
    Boolean(name || oldId),
  );
  if (location.pathname.includes("/search/"))
    return (
      <Navigate
        to={`/institutions?kind=${location.pathname.endsWith("training") ? "training" : "working"}&q=${encodeURIComponent(params.get("corp_name") ?? "")}`}
        replace
      />
    );
  if (location.pathname.includes("/write/"))
    return (
      <Navigate
        to={`/reviews/new?kind=${location.pathname.endsWith("training") ? "training" : "working"}`}
        replace
      />
    );
  if (state.data)
    return (
      <Navigate
        to={
          name
            ? `/institutions/${state.data.id}?kind=${location.pathname.includes("training") ? "training" : "working"}`
            : `/community/${state.data.id}${location.pathname.includes("/edit/") ? "/edit" : ""}`
        }
        replace
      />
    );
  return (
    <Page title="이전 주소 확인">
      <AsyncState {...state}>
        <div className="state">
          <p>
            이전 주소의 자료를 찾지 못했습니다. 아직 이전되지 않았거나 주소가
            변경되었을 수 있어요.
          </p>
          <Link className="button primary" to="/institutions">
            기관 검색
          </Link>
          <Link className="button" to="/community">
            커뮤니티
          </Link>
        </div>
      </AsyncState>
    </Page>
  );
}
function About() {
  return (
    <Page title="사회복지의 경험을 연결합니다" eyebrow="ABOUT NEEDU">
      <section className="about-intro panel">
        <p className="eyebrow">더 나은 선택을 위한 동료의 시선</p>
        <h2>
          처음의 고민을,
          <br />
          함께 쌓은 경험으로 풀어가요.
        </h2>
        <p>
          NEEDU는 사회복지 현장에서 일하고 배우는 사람들을 위한 경험 나눔
          공간입니다. 기관과 실습지에 대한 리뷰, 현장의 질문과 이야기, 새로운
          공모 정보를 한곳에서 살펴보세요.
        </p>
      </section>
      <div className="service-shortcuts about-links">
        <Link to="/institutions">
          <Icon name="building" />
          <span>
            <strong>기관과 리뷰</strong>
            <small>일과 배움의 환경을 살펴보세요.</small>
          </span>
        </Link>
        <Link to="/community">
          <Icon name="chat" />
          <span>
            <strong>동료의 이야기</strong>
            <small>질문과 경험을 함께 나눠요.</small>
          </span>
        </Link>
        <Link to="/grants">
          <Icon name="calendar" />
          <span>
            <strong>새로운 기회</strong>
            <small>현장에 필요한 공모를 찾아보세요.</small>
          </span>
        </Link>
      </div>
      <section className="panel">
        <h2>서로를 지키는 경험 나눔</h2>
        <p>
          직접 경험한 내용을 중심으로 나누고, 실명·연락처·개인 사례처럼 누군가를
          식별할 수 있는 내용은 적지 않습니다. 리뷰의 별점만으로 기관을
          판단하기보다 작성 시점과 경험의 맥락을 함께 확인해 주세요.
        </p>
        <Link to="/policies">이용·개인정보 안내 보기 →</Link>
      </section>
    </Page>
  );
}
function Policies() {
  return (
    <Page title="이용 안내와 정책">
      <section className="panel narrow">
        <h2>안전한 경험 나눔</h2>
        <p>
          직접 경험한 내용을 중심으로 적고 실명·연락처·개인 사례 등 식별 정보를
          제외해 주세요. 검수가 필요한 내용은 본인과 운영자에게만 보입니다.
        </p>
        <h2>약관과 개인정보 안내</h2>
        <p>
          서비스 이용과 회원 정보 처리에 대한 기존 안내를 확인해 주세요.
          클라우드 이전에 따른 수탁·보관 지역·보존 기간 변경은 운영자의 정책
          확정 후 고지해야 합니다.
        </p>
        {!previewEnabled && (
          <ul>
            <li>
              <a
                href="https://neighborly-arithmetic-8e6.notion.site/NEEDU-2024-10-00-3690cfa0ab124c1a86cf46cde92b1aa2?pvs=4"
                target="_blank"
                rel="noopener noreferrer"
              >
                기존 서비스 정책 안내 ↗
              </a>
            </li>
            <li>
              <a
                href="https://neighborly-arithmetic-8e6.notion.site/d262bf0970b143fa97cfb93552a1b33f"
                target="_blank"
                rel="noopener noreferrer"
              >
                기존 개인정보 안내 ↗
              </a>
            </li>
            <li>
              <a
                href="https://neighborly-arithmetic-8e6.notion.site/NEEDU-d7cb722b6a6247d38594aff27c31c036?pvs=4"
                target="_blank"
                rel="noopener noreferrer"
              >
                커뮤니티 운영 가이드 ↗
              </a>
            </li>
          </ul>
        )}
      </section>
    </Page>
  );
}
function ServiceEnded() {
  return (
    <Page title="니쥬챗 운영 안내">
      <section className="panel narrow">
        <p>
          니쥬챗은 앞으로 운영하지 않습니다. 새로운 신청과 연결은 받지 않아요.
        </p>
        <p>
          기관 리뷰·공모 정보·커뮤니티는 계속 이용할 수 있습니다. 기존 자료의
          보존·이관 방침은 운영자가 별도로 확인하며 이 화면에서 자료를 삭제하지
          않습니다.
        </p>
        <div className="actions">
          <Link className="button primary" to="/institutions">
            기관 탐색
          </Link>
          <Link className="button" to="/community">
            동료의 이야기
          </Link>
        </div>
      </section>
    </Page>
  );
}
function Shell() {
  const { profile, loading, error } = useAuth();
  const task = useTask();
  const [menu, setMenu] = useState(false);
  const location = useLocation();
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    setMenu(false);
    main.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [location.pathname]);
  return (
    <>
      <a className="skip-link" href="#main">
        본문으로 건너뛰기
      </a>
      {previewEnabled && (
        <div className="preview-notice" role="note">
          <span className="preview-dot" />
          화면 미리보기 <span>· 모든 기관·평가·글은 합성 자료입니다.</span>
          <Link to="/notice">이용 안내 ↗</Link>
        </div>
      )}
      {demoEnabled && (
        <div className="demo-banner" role="status">
          로컬 합성 데이터 화면 · 실제 계정·메일·SMS·파일 저장과 연결하지
          않습니다.
        </div>
      )}
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/" aria-label="NEEDU 홈">
            <img src="/logo.png" alt="NEEDU" />
          </Link>
          <button
            className="menu-toggle"
            aria-expanded={menu}
            aria-controls="main-nav"
            onClick={() => setMenu((x) => !x)}
          >
            메뉴 {menu ? "닫기" : "열기"}
          </button>
          <nav
            id="main-nav"
            aria-label="주 메뉴"
            className={menu ? "open" : ""}
          >
            <NavLink to="/institutions">기관·리뷰</NavLink>
            <NavLink to="/grants">공모 정보</NavLink>
            <NavLink to="/community">커뮤니티</NavLink>
            {!staging && <NavLink to="/subscribe">NEEDU레터</NavLink>}
            {profile?.admin && <NavLink to="/admin">운영 관리</NavLink>}
          </nav>
          <div className="member-nav">
            {loading ? (
              <span className="hint">확인 중…</span>
            ) : profile ? (
              <>
                <Link to="/mypage">{profile.nickname}</Link>
                <button
                  className="text-button"
                  disabled={task.busy}
                  onClick={() =>
                    void task.run(async () => {
                      await api.logout();
                      Object.keys(sessionStorage)
                        .filter((k) => k.startsWith("needu-draft:"))
                        .forEach((k) => sessionStorage.removeItem(k));
                    })
                  }
                >
                  로그아웃
                </button>
              </>
            ) : (
              <>
                <Link to="/login">
                  {previewEnabled ? "회원 기능 안내" : "로그인"}
                </Link>
                {!staging && (
                  <Link className="button small" to="/signup">
                    회원가입
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      </header>
      <main id="main" ref={main} tabIndex={-1}>
        {!configured && !demoEnabled && !previewEnabled && (
          <p className="notice">
            서비스 연결 설정을 준비 중입니다. 운영 계정·자료에는 연결하지
            않았습니다.
          </p>
        )}
        {error && configured && (
          <p className="feedback error" role="alert">
            로그인 상태 확인: {error}
          </p>
        )}
        <Feedback error={task.error} message={task.message} />
        {staging && !previewEnabled && (
          <p className="notice">
            초대된 합성 계정 전용 테스트입니다. 실제 개인정보를 입력하지 마세요.
            가입·메일·SMS·외부 크롤링은 비활성입니다.
          </p>
        )}
        {previewEnabled && !previewRouteAllowed(location.pathname) ? (
          <PreviewRestricted />
        ) : legacyDestination(location.pathname, location.search) ? (
          <Navigate
            to={legacyDestination(location.pathname, location.search)!}
            replace
          />
        ) : staging &&
          !previewEnabled &&
          !profile &&
          location.pathname !== "/login" ? (
          <Navigate to="/login" replace />
        ) : (
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/institutions" element={<Catalog />} />
            <Route
              path="/institution-request"
              element={<InstitutionRequest />}
            />
            <Route path="/institutions/:id" element={<InstitutionDetail />} />
            <Route path="/reviews/new" element={<ReviewEditor />} />
            <Route path="/reviews/:id/edit" element={<ReviewEditor />} />
            <Route path="/community" element={<Community />} />
            <Route
              path="/community/free"
              element={<Navigate to="/community?category=free" replace />}
            />
            <Route
              path="/community/question"
              element={<Navigate to="/community?category=question" replace />}
            />
            <Route path="/community/:id" element={<PostDetail />} />
            <Route path="/community/:id/edit" element={<PostEditor />} />
            <Route path="/write" element={<PostEditor />} />
            <Route path="/grants" element={<Grants />} />
            <Route path="/notice" element={<Community notice />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/signup" element={<AuthPage mode="signup" />} />
            <Route path="/find/:kind" element={<AuthPage mode="find" />} />
            <Route
              path="/reset/password/*"
              element={<AuthPage mode="reset" />}
            />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/auth/recovery" element={<AuthCallback recovery />} />
            <Route path="/auth/confirm" element={<AuthCallback />} />
            <Route path="/mypage/*" element={<Account />} />
            <Route path="/users/:nickname" element={<PublicProfile />} />
            <Route path="/admin" element={<Admin />} />
            <Route
              path="/subscribe"
              element={
                staging ? (
                  <Page title="구독 비활성">
                    테스트 환경에서는 구독과 외부 발송을 제공하지 않습니다.
                  </Page>
                ) : (
                  <Subscribe />
                )
              }
            />
            <Route path="/about" element={<About />} />
            <Route path="/policies" element={<Policies />} />
            <Route path="/service-ended" element={<ServiceEnded />} />
            <Route path="/chat/*" element={<ServiceEnded />} />
            <Route path="/needuchat" element={<ServiceEnded />} />
            <Route path="/needu-chat" element={<ServiceEnded />} />
            <Route path="/review/*" element={<Legacy />} />
            <Route path="/community/*" element={<Legacy />} />
            <Route path="/notice/*" element={<Legacy />} />
            <Route
              path="*"
              element={
                <Page title="페이지를 찾을 수 없어요">
                  <div className="state">
                    <p>주소를 확인하거나 필요한 정보부터 다시 찾아보세요.</p>
                    <Link className="button" to="/">
                      홈으로
                    </Link>
                  </div>
                </Page>
              }
            />
          </Routes>
        )}
      </main>
      <footer className="site-footer">
        <div>
          <strong>NEEDU</strong>
          <p>사회복지의 경험을 연결합니다.</p>
        </div>
        <nav aria-label="하단 메뉴">
          <Link to="/about">NEEDU 소개</Link>
          <Link to="/notice">공지사항</Link>
          <Link to="/policies">이용·개인정보 안내</Link>
          <Link to="/subscribe">레터 수신 설정</Link>
          {!previewEnabled && (
            <a
              href="https://pf.kakao.com/_CsYKG"
              target="_blank"
              rel="noopener noreferrer"
            >
              문의하기
            </a>
          )}
        </nav>
        <small>
          리뷰는 작성자의 경험입니다. 개인 식별 정보를 공개하지 말아 주세요.
        </small>
      </footer>
    </>
  );
}
class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="state" role="alert">
        <h1>화면을 표시하지 못했어요.</h1>
        <p>
          잠시 후 다시 시도해 주세요. 작성 중이던 내용을 확인할 수 있도록 뒤로
          이동할 수도 있어요.
        </p>
        <button onClick={() => this.setState({ failed: false })}>
          다시 시도
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}
export default function App() {
  if (stagingClosed && !previewEnabled)
    return (
      <main className="page">
        <h1>NEEDU 테스트 환경 준비 중</h1>
        <p>
          현재 공개 이용과 회원가입을 받지 않습니다. 합성 테스트 환경의 접근
          제한을 확인한 뒤 초대된 계정만 연결합니다.
        </p>
        <p>실제 개인정보를 입력하지 마세요.</p>
        <a className="button primary" href="/preview">
          합성 자료로 화면 미리보기
        </a>
      </main>
    );
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter basename={previewEnabled ? "/preview" : undefined}>
          <Shell />
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
