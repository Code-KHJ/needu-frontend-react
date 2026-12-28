import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "./api";
import { useAuth, useData, useTask } from "./hooks";
import type { Post, Review, Profile, Institution } from "./types";
import {
  Page,
  AsyncState,
  Feedback,
  MemberOnly,
  DateLabel,
  Captcha,
  Pagination,
  Avatar,
} from "./ui";
import { ReviewCard } from "./Catalog";
import { PostCard } from "./Community";
export function Account() {
  return (
    <MemberOnly>
      <AccountContent />
    </MemberOnly>
  );
}
function AccountContent() {
  const { profile, refresh } = useAuth();
  const [nickname, setNickname] = useState(profile?.nickname ?? ""),
    [accepted, setAccepted] = useState(profile?.policy_accepted ?? false),
    [marketing, setMarketing] = useState(profile?.marketing_email ?? false),
    [smsMarketing, setSmsMarketing] = useState(profile?.marketing_sms ?? false),
    [comments, setComments] = useState(profile?.comment_notifications ?? true),
    [phone, setPhone] = useState(""),
    [otp, setOtp] = useState(""),
    [requested, setRequested] = useState(false);
  const task = useTask();
  const uploads = useTask();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") ?? "profile";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const reviews = useData<Review[]>(
    "reviews",
    { mine: true, page },
    tab === "reviews",
  );
  const posts = useData<Post[]>("posts", { mine: true, page }, tab === "posts");
  const pointPage = Math.max(1, Number(params.get("point_page")) || 1),
    notificationPage = Math.max(
      1,
      Number(params.get("notification_page")) || 1,
    );
  const activity = useData<{
    point_log: Profile["point_log"];
    notifications: Profile["notifications"];
  }>(
    "activity",
    { point_page: pointPage, notification_page: notificationPage },
    tab === "activity",
  );
  useEffect(() => {
    if (profile) setNickname(profile.nickname);
  }, [profile?.nickname]);
  if (!profile) return null;
  return (
    <Page title={`${profile.nickname}님의 공간`} eyebrow="마이페이지">
      <div className="tabs">
        {[
          ["profile", "회원 정보"],
          ["reviews", "내 리뷰"],
          ["posts", "내 이야기"],
          ["activity", "경력·포인트·알림"],
        ].map(([key, label]) => (
          <button
            key={key}
            aria-pressed={tab === key}
            onClick={() => setParams({ tab: key })}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "profile" && (
        <div className="two-columns">
          <section className="panel">
            <Avatar path={profile.avatar_path} nickname={profile.nickname} />
            <h2>프로필과 수신 설정</h2>
            <p className="hint">
              이메일 {profile.email} ·{" "}
              {profile.email_verified ? "인증 완료" : "인증 대기"}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void task.run(async () => {
                  await api.command("profile", {
                    nickname,
                    avatar_path: profile.avatar_path,
                    policy_accepted: accepted,
                    marketing_email: marketing,
                    marketing_sms: smsMarketing,
                    comment_notifications: comments,
                  });
                  await refresh();
                  return "설정을 저장했습니다.";
                });
              }}
            >
              <label>
                닉네임
                <input
                  required
                  minLength={2}
                  maxLength={30}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                />
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(e) => setAccepted(e.target.checked)}
                  required
                />
                <span>
                  <Link to="/policies">필수 약관·개인정보 안내</Link>를 확인하고
                  동의합니다.
                </span>
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={comments}
                  onChange={(e) => setComments(e.target.checked)}
                />
                내 이야기의 댓글 이메일 알림
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={marketing}
                  onChange={(e) => setMarketing(e.target.checked)}
                />
                선택: 마케팅 이메일 수신
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={smsMarketing}
                  onChange={(e) => setSmsMarketing(e.target.checked)}
                />
                선택: 마케팅 SMS 수신
              </label>
              <button className="primary" disabled={task.busy}>
                설정 저장
              </button>
            </form>
            <label>
              프로필 이미지 (JPG·PNG·WebP, 최대 2MB)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploads.busy}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  void uploads.run(async () => {
                    const uploaded = await api.upload(file, "avatars");
                    await api.command("profile", {
                      nickname,
                      avatar_path: uploaded.path,
                      policy_accepted: accepted,
                      marketing_email: marketing,
                      marketing_sms: smsMarketing,
                      comment_notifications: comments,
                    });
                    await refresh();
                    return "프로필 이미지를 변경했습니다.";
                  });
                }}
              />
            </label>
            <Feedback error={uploads.error} message={uploads.message} />
            <Link to="/reset/password">비밀번호 변경</Link>
          </section>
          <section className="panel" id="phone">
            <h2>전화번호 인증</h2>
            <p className="hint">
              {profile.phone_verified ? "인증 완료" : "인증되지 않음"} · SMS
              설정이 준비되지 않은 환경에서는 발송을 완료 처리하지 않습니다.
            </p>
            <label>
              전화번호
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+821012345678"
                autoComplete="tel"
              />
            </label>
            <button
              disabled={task.busy || !/^\+[1-9]\d{7,14}$/.test(phone)}
              onClick={() =>
                void task.run(async () => {
                  await api.phone(phone);
                  setRequested(true);
                  return "인증번호를 보냈습니다.";
                })
              }
            >
              인증번호 요청
            </button>
            {requested && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void task.run(async () => {
                    await api.verifyPhone(phone, otp);
                    await refresh();
                    return "전화번호 인증을 완료했습니다.";
                  });
                }}
              >
                <label>
                  인증번호
                  <input
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                    autoComplete="one-time-code"
                  />
                </label>
                <button disabled={task.busy}>인증 확인</button>
              </form>
            )}
            <hr />
            <h2>회원탈퇴</h2>
            <p className="hint">
              탈퇴 요청 후 운영자가 게시물 익명화·개인정보 파기·보존 의무를
              확인합니다. 처리 전까지 진행 상태를 문의할 수 있어요.
            </p>
            <button
              className="danger"
              onClick={() => {
                const confirmation = window.prompt(
                  "탈퇴를 요청하려면 회원탈퇴를 입력해 주세요.",
                );
                if (confirmation)
                  void task.run(async () => {
                    const result = await api.command("request_deletion", {
                      confirmation,
                    });
                    return result.message;
                  });
              }}
            >
              회원탈퇴 요청
            </button>
          </section>
        </div>
      )}
      {tab === "reviews" && (
        <AsyncState {...reviews} empty={reviews.data?.length === 0}>
          <div className="stack">
            {reviews.data?.map((r) => (
              <ReviewCard
                key={r.id}
                review={r}
                onChange={() => {
                  reviews.reload();
                  void refresh();
                }}
              />
            ))}
          </div>
        </AsyncState>
      )}
      {tab === "posts" && (
        <AsyncState {...posts} empty={posts.data?.length === 0}>
          <div className="stack">
            {posts.data?.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </AsyncState>
      )}
      {(tab === "reviews" || tab === "posts") && (
        <Pagination
          label="내 작성 목록 페이지"
          page={page}
          hasNext={
            ((tab === "reviews" ? reviews : posts).data?.length ?? 0) >= 20
          }
          onPage={(n) => setParams({ tab, page: String(n) })}
        />
      )}
      {tab === "activity" && (
        <AsyncState {...activity}>
          <div className="two-columns">
            <section className="panel">
              <h2>내 경력</h2>
              {profile.careers.length ? (
                profile.careers.map((c) => (
                  <div key={c.id}>
                    <strong>{c.role}</strong>
                    <p>
                      {c.start_date} ~ {c.end_date ?? "재직 중"}
                    </p>
                    <Link to={`/institutions/${c.institution_id}`}>
                      기관 보기
                    </Link>
                  </div>
                ))
              ) : (
                <p>
                  전현직 리뷰를 작성하면 연결된 경력을 관리할 수 있어요. 경력
                  수정은 내 리뷰에서 할 수 있습니다.
                </p>
              )}
              <h2>활동 포인트 {profile.points}점</h2>
              <p className="hint">활동 내역을 페이지별로 확인할 수 있습니다.</p>
              {(activity.data?.point_log ?? []).map((p, i) => (
                <p key={i}>
                  {p.reason}{" "}
                  <strong>
                    {p.amount > 0 ? "+" : ""}
                    {p.amount}
                  </strong>{" "}
                  · <DateLabel value={p.created_at} />
                </p>
              ))}
              <Pagination
                label="활동 이력 페이지"
                page={pointPage}
                hasNext={(activity.data?.point_log.length ?? 0) >= 100}
                onPage={(n) =>
                  setParams({
                    tab,
                    point_page: String(n),
                    notification_page: String(notificationPage),
                  })
                }
              />
            </section>
            <section className="panel">
              <h2>내 알림</h2>
              <p className="hint">알림을 페이지별로 확인할 수 있습니다.</p>
              {(activity.data?.notifications.length ?? 0) ? (
                (activity.data?.notifications ?? []).map((n) => (
                  <p key={n.id}>
                    <Link
                      to={n.path}
                      onClick={() =>
                        void task.run(async () => {
                          await api.command("notification_read", { id: n.id });
                          await refresh();
                        })
                      }
                    >
                      {n.title}
                    </Link>{" "}
                    {!n.read_at && <span className="badge">새 알림</span>}
                  </p>
                ))
              ) : (
                <p>새 알림이 없습니다.</p>
              )}
              <Pagination
                label="알림 페이지"
                page={notificationPage}
                hasNext={(activity.data?.notifications.length ?? 0) >= 50}
                onPage={(n) =>
                  setParams({
                    tab,
                    point_page: String(pointPage),
                    notification_page: String(n),
                  })
                }
              />
            </section>
          </div>
        </AsyncState>
      )}
      <Feedback error={task.error} message={task.message} />
    </Page>
  );
}
interface AdminData {
  pending: {
    id: string;
    type: string;
    title: string;
    body: string;
    reason: string;
    status: string;
  }[];
  reports: {
    id: string;
    target_type: string;
    target_id: string;
    reason: string;
    status: string;
  }[];
  jobs: {
    id: string;
    source: string;
    business_date: string;
    status: string;
    attempts: number;
    last_error: string | null;
  }[];
  account_requests: { user_id: string; requested_at: string }[];
  missing_sources: { source: string; business_date: string }[];
  members: {
    id: string;
    nickname: string;
    status: string;
    email: string;
    contributor: boolean;
  }[];
  institution_requests: {
    id: string;
    name: string;
    city: string;
    district: string;
    note: string;
  }[];
  delivery_failures: {
    id: string;
    kind: string;
    attempts: number;
    last_error: string;
  }[];
}
export function Admin() {
  return (
    <MemberOnly>
      <AdminContent />
    </MemberOnly>
  );
}
function AdminContent() {
  const { profile } = useAuth();
  const [params, setParams] = useSearchParams();
  const [memberSearch, setMemberSearch] = useState(
    params.get("member_q") ?? "",
  );
  const pageFor = (key: string) => Math.max(1, Number(params.get(key)) || 1);
  const movePage = (key: string, n: number) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set(key, String(n));
      return next;
    });
  const state = useData<AdminData>(
    "admin",
    Object.fromEntries(params),
    Boolean(profile?.admin),
  );
  const task = useTask();
  const [name, setName] = useState(""),
    [city, setCity] = useState(""),
    [district, setDistrict] = useState("");
  const [institutionId, setInstitutionId] = useState<number | null>(null),
    [institutionQuery, setInstitutionQuery] = useState(""),
    [institutionTags, setInstitutionTags] = useState("");
  const institutions = useData<{ items: Institution[] }>(
    "institutions",
    { q: institutionQuery },
    Boolean(profile?.admin && institutionQuery.trim().length >= 2),
  );
  if (!profile?.admin)
    return (
      <Page title="접근 권한 확인">
        <div className="state">관리자만 볼 수 있는 화면입니다.</div>
      </Page>
    );
  return (
    <Page
      title="운영 관리"
      eyebrow="관리자"
      actions={
        <Link className="button" to="/write?category=notice">
          공지 작성
        </Link>
      }
    >
      <p className="notice">
        처리 사유를 기록하고 검수·신고·수집 실패를 확인합니다. 권한 부여와 실제
        계정 파기는 승인된 운영 절차로 분리합니다.
      </p>
      <AsyncState {...state}>
        <div className="two-columns">
          <section className="panel">
            <h2>검수 대기·보류 {state.data?.pending.length ?? 0}건</h2>
            {state.data?.pending.map((p) => (
              <article className="admin-item" key={p.id}>
                <strong>{p.title}</strong>
                <p>{p.reason}</p>
                <pre>{p.body}</pre>
                <div className="actions">
                  {[
                    ["published", "게시 승인"],
                    ["blocked", "게시 보류"],
                  ].map(([status, label]) => (
                    <button
                      key={status}
                      disabled={task.busy}
                      onClick={() => {
                        const reason =
                          window.prompt("처리 사유를 입력해 주세요.");
                        if (reason)
                          void task.run(async () => {
                            await api.command("admin_moderate", {
                              id: p.id,
                              type: p.type,
                              status,
                              reason,
                            });
                            state.reload();
                            return "검수 결과를 기록했습니다.";
                          });
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </article>
            ))}
            <Pagination
              label="검수 목록 페이지"
              page={pageFor("pending_page")}
              hasNext={(state.data?.pending.length ?? 0) >= 100}
              onPage={(n) => movePage("pending_page", n)}
            />
            {state.data?.pending.length === 0 && (
              <p>확인할 검수 항목이 없습니다.</p>
            )}
          </section>
          <section className="panel">
            <h2>신고 처리</h2>
            {state.data?.reports.map((r) => (
              <article className="admin-item" key={r.id}>
                <span className="badge">{r.status}</span>
                <p>{r.reason}</p>
                <small>
                  {r.target_type} · {r.target_id}
                </small>
                <button
                  onClick={() => {
                    const resolution =
                      window.prompt("조치·확인 내용을 입력해 주세요.");
                    if (resolution)
                      void task.run(async () => {
                        await api.command("admin_report", {
                          id: r.id,
                          status: "resolved",
                          resolution,
                        });
                        state.reload();
                      });
                  }}
                >
                  처리 완료 기록
                </button>
              </article>
            ))}
            {state.data?.reports.length === 0 && <p>접수된 신고가 없습니다.</p>}
            <Pagination
              label="신고 목록 페이지"
              page={pageFor("reports_page")}
              hasNext={(state.data?.reports.length ?? 0) >= 100}
              onPage={(n) => movePage("reports_page", n)}
            />
            <h2>회원 상태</h2>
            <form
              className="search-inline"
              onSubmit={(e) => {
                e.preventDefault();
                setParams((previous) => {
                  const next = new URLSearchParams(previous);
                  next.set("member_q", memberSearch);
                  next.set("members_page", "1");
                  return next;
                });
              }}
            >
              <label>
                회원 검색
                <input
                  type="search"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="닉네임 또는 이메일"
                />
              </label>
              <button>회원 찾기</button>
            </form>
            {state.data?.members?.map((m) => (
              <div className="admin-item" key={m.id}>
                <strong>{m.nickname}</strong>
                <p>
                  {m.email} · {m.status === "active" ? "정상" : "이용 정지"}
                </p>
                <button
                  disabled={task.busy}
                  onClick={() => {
                    const reason = window.prompt(
                      "상태 변경 사유를 5자 이상 입력해 주세요.",
                    );
                    if (reason)
                      void task.run(async () => {
                        await api.command("admin_member", {
                          id: m.id,
                          status:
                            m.status === "active" ? "suspended" : "active",
                          reason,
                        });
                        state.reload();
                        return "회원 상태 변경을 기록했습니다.";
                      });
                  }}
                >
                  상태 변경
                </button>
              </div>
            ))}
            <Pagination
              label="회원 목록 페이지"
              page={pageFor("members_page")}
              hasNext={(state.data?.members.length ?? 0) >= 100}
              onPage={(n) => movePage("members_page", n)}
            />
            <h2>탈퇴 요청</h2>
            {state.data?.account_requests.map((r) => (
              <p key={r.user_id}>
                요청 ID {r.user_id} · <DateLabel value={r.requested_at} />
              </p>
            ))}
            <Pagination
              label="탈퇴 요청 페이지"
              page={pageFor("account_page")}
              hasNext={(state.data?.account_requests.length ?? 0) >= 100}
              onPage={(n) => movePage("account_page", n)}
            />
          </section>
          <section className="panel">
            <h2>출처별 수집 상태</h2>
            {state.data?.missing_sources?.map((j) => (
              <p className="error" key={j.source + j.business_date}>
                실행 기록 누락: {j.source} · {j.business_date}
              </p>
            ))}
            {state.data?.delivery_failures?.map((j) => (
              <p className="error" key={j.id}>
                발송·검수 재시도 필요: {j.kind} · {j.attempts}회 ·{" "}
                {j.last_error}
              </p>
            ))}
            <Pagination
              label="발송 실패 페이지"
              page={pageFor("delivery_page")}
              hasNext={(state.data?.delivery_failures.length ?? 0) >= 50}
              onPage={(n) => movePage("delivery_page", n)}
            />
            {state.data?.jobs.map((j) => (
              <div className="admin-item" key={j.id}>
                <strong>
                  {j.source} · {j.business_date}
                </strong>
                <p>
                  {j.status} · 시도 {j.attempts}회
                </p>
                {j.last_error && <p className="error">{j.last_error}</p>}
                {j.status === "failed" && (
                  <button
                    disabled={task.busy}
                    onClick={() =>
                      void task.run(async () => {
                        await api.command("admin_retry_job", { id: j.id });
                        state.reload();
                        return "다음 예약 실행에서 다시 확인합니다.";
                      })
                    }
                  >
                    재시도 예약
                  </button>
                )}
              </div>
            ))}
            <Pagination
              label="수집 작업 페이지"
              page={pageFor("jobs_page")}
              hasNext={(state.data?.jobs.length ?? 0) >= 30}
              onPage={(n) => movePage("jobs_page", n)}
            />
            {state.data?.jobs.length === 0 && (
              <p>
                수집 기록이 없습니다. Cron 설정과 최근 실행 여부를 확인해
                주세요.
              </p>
            )}
          </section>
          <section className="panel">
            <h2>기관 등록 요청</h2>
            {state.data?.institution_requests?.map((r) => (
              <div className="admin-item" key={r.id}>
                <strong>{r.name}</strong>
                <p>
                  {r.city} {r.district} · {r.note}
                </p>
                <button
                  disabled={task.busy}
                  onClick={() =>
                    void task.run(async () => {
                      await api.command("admin_institution", {
                        name: r.name,
                        city: r.city,
                        district: r.district,
                        request_id: r.id,
                      });
                      state.reload();
                      return "등록 요청을 처리했습니다.";
                    })
                  }
                >
                  확인 후 기관 등록
                </button>
              </div>
            ))}
            <Pagination
              label="기관 요청 페이지"
              page={pageFor("requests_page")}
              hasNext={(state.data?.institution_requests.length ?? 0) >= 100}
              onPage={(n) => movePage("requests_page", n)}
            />
            <h2>기관 등록·수정</h2>
            <label>
              수정할 기관 검색
              <input
                type="search"
                value={institutionQuery}
                onChange={(e) => setInstitutionQuery(e.target.value)}
                placeholder="기관명 두 글자 이상"
              />
            </label>
            {institutionQuery.trim().length >= 2 && (
              <AsyncState
                {...institutions}
                empty={institutions.data?.items.length === 0}
              >
                <div className="stack">
                  {institutions.data?.items.map((i) => (
                    <button
                      key={i.id}
                      onClick={() => {
                        setInstitutionId(i.id);
                        setName(i.name);
                        setCity(i.city);
                        setDistrict(i.district);
                        setInstitutionTags(i.tags.join(", "));
                      }}
                    >
                      {i.name} 수정
                    </button>
                  ))}
                </div>
              </AsyncState>
            )}
            {institutionId && (
              <p className="notice">
                기관 #{institutionId} 수정 중{" "}
                <button
                  onClick={() => {
                    setInstitutionId(null);
                    setName("");
                    setCity("");
                    setDistrict("");
                    setInstitutionTags("");
                  }}
                >
                  신규 등록으로 전환
                </button>
              </p>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void task.run(async () => {
                  await api.command("admin_institution", {
                    ...(institutionId ? { id: institutionId } : {}),
                    name,
                    city,
                    district,
                    tags: institutionTags
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean),
                  });
                  setName("");
                  setInstitutionId(null);
                  setCity("");
                  setDistrict("");
                  setInstitutionTags("");
                  institutions.reload();
                  return "기관 정보를 저장했습니다.";
                });
              }}
            >
              <label>
                기관명
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <label>
                시·도
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </label>
              <label>
                시·군·구
                <input
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                />
              </label>
              <label>
                기관 태그
                <input
                  value={institutionTags}
                  onChange={(e) => setInstitutionTags(e.target.value)}
                  placeholder="쉼표로 구분"
                />
              </label>
              <button className="primary" disabled={task.busy}>
                {institutionId ? "기관 정보 저장" : "기관 등록"}
              </button>
            </form>
          </section>
        </div>
      </AsyncState>
      <Feedback error={task.error} message={task.message} />
    </Page>
  );
}
export function Subscribe() {
  const [email, setEmail] = useState(""),
    [captcha, setCaptcha] = useState(""),
    [agree, setAgree] = useState(false);
  const [params] = useSearchParams();
  const token = params.get("token");
  const task = useTask();
  return (
    <Page title="NEEDU레터" eyebrow="선택한 소식만">
      <section className="panel narrow">
        <p>
          기관과 동료의 이야기, 새로운 기회를 이메일로 만나 보세요. 확인
          메일에서 구독을 완료해야 등록됩니다.
        </p>
        {token ? (
          <div>
            <p>이 이메일의 구독 설정을 변경합니다.</p>
            <div className="actions">
              <button
                disabled={task.busy}
                className="primary"
                onClick={() =>
                  void task.run(async () => {
                    await api.subscription({ action: "confirm", token });
                    return "구독을 확인했습니다.";
                  })
                }
              >
                구독 확인
              </button>
              <button
                disabled={task.busy}
                onClick={() =>
                  void task.run(async () => {
                    await api.subscription({ action: "unsubscribe", token });
                    return "구독을 해지했습니다.";
                  })
                }
              >
                구독 해지
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void task.run(async () => {
                const result = await api.subscription({
                  action: "subscribe",
                  email,
                  captcha,
                });
                return result.message;
              });
            }}
          >
            <label>
              이메일
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="check">
              <input
                type="checkbox"
                required
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
              />
              레터 발송을 위한 이메일 수집·이용에 동의합니다.
            </label>
            <Captcha onToken={setCaptcha} />
            <button className="primary" disabled={task.busy || !agree}>
              구독 확인 메일 받기
            </button>
            <p className="hint">
              메일과 봇 방지 설정이 준비되지 않은 환경에서는 발송을 완료
              처리하지 않습니다.
            </p>
          </form>
        )}
        <Feedback error={task.error} message={task.message} />
      </section>
    </Page>
  );
}

export function InstitutionRequest() {
  const task = useTask();
  return (
    <MemberOnly>
      <Page title="기관 등록 요청" eyebrow="기관 정보">
        <form
          className="panel narrow"
          onSubmit={(e) => {
            e.preventDefault();
            const values = Object.fromEntries(new FormData(e.currentTarget));
            void task.run(async () => {
              const result = await api.command("request_institution", values);
              return result.message;
            });
          }}
        >
          <p>
            목록에 없는 기관의 정보를 알려 주세요. 운영자가 중복과 공개 정보를
            확인한 뒤 등록합니다.
          </p>
          <label>
            기관명
            <input name="name" required maxLength={200} />
          </label>
          <label>
            시·도
            <input name="city" required maxLength={50} />
          </label>
          <label>
            시·군·구
            <input name="district" maxLength={100} />
          </label>
          <label>
            확인에 도움이 되는 공개 정보
            <textarea name="note" maxLength={2000} />
          </label>
          <Feedback error={task.error} message={task.message} />
          <button className="primary" disabled={task.busy}>
            등록 요청
          </button>
        </form>
      </Page>
    </MemberOnly>
  );
}
