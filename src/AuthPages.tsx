import { staging } from "./staging";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api, client } from "./api";
import { demoEnabled } from "./demo";
import { useAuth, useTask } from "./hooks";
import { Page, Feedback, Captcha } from "./ui";
export function safeNext(value: string | null) {
  return value &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\")
    ? value
    : "/mypage";
}
export function AuthPage({
  mode,
}: {
  mode: "login" | "signup" | "find" | "reset";
}) {
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [confirm, setConfirm] = useState(""),
    [accepted, setAccepted] = useState(false),
    [captcha, setCaptcha] = useState("");
  const task = useTask();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const { refresh } = useAuth();
  const title = {
    login: "다시 만나 반가워요",
    signup: "동료의 경험과 연결되는 시작",
    find: "계정 복구",
    reset: "새 비밀번호 설정",
  }[mode];
  if (staging && mode !== "login")
    return (
      <Page title="테스트 기능 비활성">
        가입·계정 복구·외부 인증은 테스트 환경에서 제공하지 않습니다. 초대된
        합성 계정으로 로그인해 주세요.
      </Page>
    );
  return (
    <Page title={title} eyebrow="회원 서비스">
      <div className="auth-layout">
        <section className="panel">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void task.run(async () => {
                if (mode === "login") {
                  await api.login(email, password, captcha);
                  await refresh();
                  nav(safeNext(params.get("next")));
                  return;
                }
                if (mode === "signup") {
                  if (new TextEncoder().encode(password).length > 72)
                    throw new Error(
                      "비밀번호는 UTF-8 72바이트 이내로 입력해 주세요.",
                    );
                  if (!accepted) throw new Error("필수 동의를 확인해 주세요.");
                  if (password !== confirm)
                    throw new Error("비밀번호가 서로 다릅니다.");
                  await api.signup(email, password, captcha);
                  return "확인 메일을 보냈습니다. 메일에서 인증한 뒤 프로필 설정을 마무리해 주세요.";
                }
                if (mode === "find") {
                  await api.reset(email, captcha);
                  return "가입된 이메일이라면 재설정 안내를 보냈습니다. 받은편지함과 스팸함을 확인해 주세요.";
                }
                if (new TextEncoder().encode(password).length > 72)
                  throw new Error(
                    "비밀번호는 UTF-8 72바이트 이내로 입력해 주세요.",
                  );
                if (password !== confirm)
                  throw new Error("비밀번호가 서로 다릅니다.");
                await api.password(password);
                return "비밀번호를 변경했습니다. 마이페이지에서 계정 상태를 확인해 주세요.";
              });
            }}
          >
            {mode !== "reset" && (
              <label>
                이메일
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
            )}
            {mode !== "find" && (
              <label>
                비밀번호
                <input
                  type="password"
                  name="password"
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  minLength={mode === "login" ? 1 : 12}
                  maxLength={72}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-describedby="password-help"
                />
              </label>
            )}
            {(mode === "signup" || mode === "reset") && (
              <>
                <p id="password-help" className="hint">
                  12자 이상으로 설정해 주세요. 기존 계정은 사용하던 비밀번호로
                  로그인할 수 있어요.
                </p>
                <label>
                  비밀번호 확인
                  <input
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                  />
                </label>
              </>
            )}
            {mode === "signup" && (
              <label className="check">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(e) => setAccepted(e.target.checked)}
                  required
                />
                <span>
                  <Link to="/policies">이용약관·개인정보 처리 안내</Link>를
                  확인했습니다. 마케팅 수신은 가입 후 별도로 선택할 수 있어요.
                </span>
              </label>
            )}
            {mode !== "reset" && <Captcha onToken={setCaptcha} />}
            <Feedback error={task.error} message={task.message} />
            <button className="primary" disabled={task.busy}>
              {task.busy
                ? "처리 중…"
                : mode === "login"
                  ? "로그인"
                  : mode === "signup"
                    ? "확인 메일 받기"
                    : mode === "find"
                      ? "재설정 안내 받기"
                      : "비밀번호 변경"}
            </button>
          </form>
          {!staging && (mode === "login" || mode === "signup") && (
            <>
              <div className="divider">또는</div>
              <div className="social">
                <button
                  type="button"
                  onClick={() =>
                    void task.run(async () => {
                      await api.oauth("kakao");
                    })
                  }
                >
                  카카오로 계속하기
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void task.run(async () => {
                      await api.oauth("google");
                    })
                  }
                >
                  Google로 계속하기
                </button>
              </div>
            </>
          )}
          <div className="inline-links">
            <Link to="/login">로그인</Link>
            {!staging && (
              <>
                <Link to="/signup">회원가입</Link>
                <Link to="/find/pw">계정 복구</Link>
              </>
            )}
          </div>
          {mode === "find" && (
            <p className="hint">
              개인정보 보호를 위해 이메일 목록을 조회해 드리지 않습니다. 가입할
              때 사용한 이메일로 복구를 요청해 주세요.
            </p>
          )}
          {demoEnabled && (
            <p className="hint">
              로컬 합성 모드: 메일·SMS를 보내지 않습니다. member@example.invalid
              / admin@example.invalid로 화면을 확인할 수 있어요.
            </p>
          )}
        </section>
        <aside className="panel quiet">
          <h2>경험이 다음 선택을 도울 수 있도록</h2>
          <p>
            기관과 실습지의 경험, 공모 정보, 동료의 이야기를 차근차근
            살펴보세요.
          </p>
          <p>
            리뷰에 개인의 연락처와 특정인을 식별할 수 있는 정보를 적지 말아
            주세요.
          </p>
        </aside>
      </div>
    </Page>
  );
}
export function AuthCallback({ recovery = false }: { recovery?: boolean }) {
  const task = useTask();
  const nav = useNavigate();
  const ran = useRef(false);
  const { refresh } = useAuth();
  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    void task.run(async () => {
      const params = new URLSearchParams(location.search);
      const code = params.get("code");
      const hash = params.get("token_hash");
      const type = params.get("type");
      if (!client) throw new Error("연결 설정이 필요합니다.");
      if (code) {
        const { error } = await client.auth.exchangeCodeForSession(code);
        if (error) throw error;
      } else if (
        hash &&
        ["signup", "recovery", "invite", "magiclink", "email_change"].includes(
          type ?? "",
        )
      ) {
        const { error } = await client.auth.verifyOtp({
          token_hash: hash,
          type: type as
            "signup" | "recovery" | "invite" | "magiclink" | "email_change",
        });
        if (error) throw error;
      } else
        throw new Error(
          "인증 링크가 유효하지 않습니다. 새 링크를 요청해 주세요.",
        );
      await refresh();
      nav(recovery || type === "recovery" ? "/reset/password" : "/mypage", {
        replace: true,
      });
    });
  }, []);
  return (
    <Page title="본인 확인">
      <div className="panel">
        <p>인증 요청을 확인하고 있어요.</p>
        <Feedback error={task.error} message={task.message} />
        {task.error && <Link to="/find/pw">새 인증 링크 요청</Link>}
      </div>
    </Page>
  );
}
