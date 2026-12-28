import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { api } from "./api";
import { useAuth } from "./hooks";
import type { Status } from "./types";
import { statusText } from "./types";
export function Page({
  title,
  eyebrow,
  children,
  actions,
}: {
  title: string;
  eyebrow?: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  useEffect(() => {
    document.title = `${title} · NEEDU`;
  }, [title]);
  return (
    <>
      <div className="page-heading">
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1>{title}</h1>
        </div>
        {actions}
      </div>
      {children}
    </>
  );
}
export function AsyncState({
  loading,
  error,
  reload,
  empty,
  children,
}: {
  loading: boolean;
  error: string;
  reload: () => void;
  empty?: boolean;
  children: ReactNode;
}) {
  if (loading)
    return (
      <div className="state" role="status">
        <span className="spinner" />
        내용을 불러오고 있어요.
      </div>
    );
  if (error)
    return (
      <div className="state error" role="alert">
        <p>{error}</p>
        <button onClick={reload}>다시 시도</button>
      </div>
    );
  if (empty)
    return (
      <div className="state">
        <strong>아직 등록된 내용이 없어요.</strong>
        <p>검색 조건을 줄이거나 첫 경험을 나눠 주세요.</p>
      </div>
    );
  return <>{children}</>;
}
export function Feedback({
  error,
  message,
}: {
  error: string;
  message: string;
}) {
  return (
    <>
      {error && (
        <p className="feedback error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="feedback success" role="status">
          {message}
        </p>
      )}
    </>
  );
}
export function StatusBadge({
  status,
  reason,
}: {
  status: Status;
  reason?: string;
}) {
  return status === "published" ? null : (
    <span className={`badge ${status}`} title={reason}>
      {statusText[status]}
    </span>
  );
}
export function MemberOnly({ children }: { children: ReactNode }) {
  const { profile, loading } = useAuth();
  const location = useLocation();
  if (loading)
    return (
      <div className="state" role="status">
        로그인 상태를 확인하고 있어요.
      </div>
    );
  if (!profile)
    return (
      <Navigate
        to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`}
        replace
      />
    );
  if (!profile.policy_accepted && location.pathname !== "/mypage")
    return (
      <div className="state">
        <h1>프로필 설정을 마무리해 주세요.</h1>
        <p>닉네임과 필수 동의를 확인하면 경험을 나눌 수 있어요.</p>
        <Link className="button" to="/mypage">
          설정 계속하기
        </Link>
      </div>
    );
  if (
    profile.phone_required &&
    !profile.phone_verified &&
    location.pathname !== "/mypage"
  )
    return (
      <div className="state">
        <h1>전화번호 인증을 완료해 주세요.</h1>
        <p>경험을 나누기 전에 마이페이지에서 전화번호를 확인합니다.</p>
        <Link className="button" to="/mypage?tab=profile#phone">
          전화번호 인증하기
        </Link>
      </div>
    );
  return <>{children}</>;
}
export function DateLabel({ value }: { value: string }) {
  const date = new Date(value);
  return (
    <time dateTime={value}>
      {Number.isNaN(date.valueOf())
        ? "날짜 확인 중"
        : new Intl.DateTimeFormat("ko-KR", {
            timeZone: "Asia/Seoul",
            dateStyle: "medium",
          }).format(date)}
    </time>
  );
}
export { retiredLink, contentUrl } from "./content";
const MarkdownView = lazy(() => import("./Markdown"));
export function RichText({ text }: { text: string }) {
  return (
    <Suspense fallback={<div className="prose">{text}</div>}>
      <MarkdownView text={text} />
    </Suspense>
  );
}
export function Attachment({
  path,
  bucket = "community",
}: {
  path: string;
  bucket?: "avatars" | "community";
}) {
  const [url, setUrl] = useState(""),
    [error, setError] = useState(false);
  useEffect(() => {
    let live = true;
    api
      .asset(path, bucket)
      .then((x) => {
        if (live) setUrl(x);
      })
      .catch(() => {
        if (live) setError(true);
      });
    return () => {
      live = false;
    };
  }, [path, bucket]);
  return (
    <div>
      {error ? (
        <span>첨부파일을 불러오지 못했습니다.</span>
      ) : url ? (
        <a href={url} target="_blank" rel="noopener noreferrer">
          첨부파일 열기 ↗
        </a>
      ) : (
        <span role="status">첨부파일 확인 중…</span>
      )}
    </div>
  );
}
export function Captcha({ onToken }: { onToken: (token: string) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const key = import.meta.env.VITE_TURNSTILE_SITE_KEY;
  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    let widget: string | undefined;
    const render = () => {
      if (!cancelled && host.current && window.turnstile)
        widget = window.turnstile.render(host.current, {
          sitekey: key,
          callback: onToken,
          "expired-callback": () => onToken(""),
        });
    };
    let script = document.querySelector<HTMLScriptElement>("#needu-captcha");
    if (window.turnstile) render();
    else {
      if (!script) {
        script = document.createElement("script");
        script.id = "needu-captcha";
        script.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        document.head.append(script);
      }
      script.addEventListener("load", render);
    }
    return () => {
      cancelled = true;
      script?.removeEventListener("load", render);
      if (widget) window.turnstile?.remove(widget);
    };
  }, [key, onToken]);
  return key ? <div ref={host} /> : null;
}
declare global {
  interface Window {
    turnstile?: {
      render: (
        element: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback": () => void;
        },
      ) => string;
      remove: (id: string) => void;
    };
  }
}

export function Pagination({
  page,
  hasNext,
  onPage,
  label,
}: {
  page: number;
  hasNext: boolean;
  onPage: (page: number) => void;
  label: string;
}) {
  return (
    <nav className="pagination" aria-label={label}>
      <button disabled={page <= 1} onClick={() => onPage(page - 1)}>
        이전
      </button>
      <span>{page} 페이지</span>
      <button disabled={!hasNext} onClick={() => onPage(page + 1)}>
        다음
      </button>
    </nav>
  );
}

export function Avatar({
  path,
  nickname,
}: {
  path?: string | null;
  nickname: string;
}) {
  const [source, setSource] = useState<{ path: string; url: string } | null>(
    null,
  );
  useEffect(() => {
    let live = true;
    if (path)
      api
        .asset(path, "avatars")
        .then((url) => {
          if (live) setSource({ path, url });
        })
        .catch(() => {
          if (live) setSource(null);
        });
    return () => {
      live = false;
    };
  }, [path]);
  return source && source.path === path ? (
    <img
      className="avatar"
      src={source.url}
      alt={`${nickname}님의 프로필 이미지`}
      onError={() => setSource(null)}
    />
  ) : (
    <span
      className="avatar placeholder"
      role="img"
      aria-label={`${nickname}님의 기본 프로필`}
    >
      {nickname.slice(0, 1)}
    </span>
  );
}
