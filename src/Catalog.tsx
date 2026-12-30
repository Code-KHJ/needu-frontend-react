import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { api } from "./api";
import { useAuth, useData, useTask } from "./hooks";
import type { Institution, Review, Kind } from "./types";
import { ratings } from "./types";
import {
  Page,
  AsyncState,
  Feedback,
  MemberOnly,
  StatusBadge,
  DateLabel,
} from "./ui";
export function InstitutionCard({ item }: { item: Institution }) {
  return (
    <Link className="institution-card" to={`/institutions/${item.id}`}>
      <div className="institution-copy">
        <h2>{item.name}</h2>
        <p className="institution-location">
          {item.city} {item.district}
        </p>
        <div className="tags">
          {item.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </div>
      <div className="institution-rating">
        <strong className="score">
          {Number(item.score) > 0
            ? `★ ${Number(item.score).toFixed(1)}`
            : "평가 대기"}
        </strong>
        <span>리뷰 {item.review_count}개</span>
        <span className="card-more">리뷰 보기 →</span>
      </div>
    </Link>
  );
}
export function Catalog() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? ""),
    [city, setCity] = useState(params.get("city") ?? ""),
    [kind, setKind] = useState(params.get("kind") ?? ""),
    [minScore, setMinScore] = useState(params.get("min_score") ?? "0"),
    [tag, setTag] = useState(params.get("tag") ?? "");
  useEffect(() => {
    setQ(params.get("q") ?? "");
    setCity(params.get("city") ?? "");
    setKind(params.get("kind") ?? "");
    setMinScore(params.get("min_score") ?? "0");
    setTag(params.get("tag") ?? "");
  }, [params]);
  const state = useData<{ items: Institution[]; page: number }>(
    "institutions",
    Object.fromEntries(params),
  );
  const page = Number(params.get("page") ?? 1);
  return (
    <Page
      title="나에게 맞는 기관을 찾아보세요"
      eyebrow="기관 탐색"
      actions={
        <Link className="button primary" to="/reviews/new">
          경험 나누기
        </Link>
      }
    >
      {params.get("legacy_filter_notice") && (
        <p className="notice">
          이전 주소의 복수 별점·태그 번호는 현재 조건으로 자동 변환하지
          않았습니다. 아래에서 검색 조건을 다시 선택해 주세요.
        </p>
      )}
      <form
        className="panel search-form"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          setParams({
            q,
            city,
            kind,
            min_score: minScore,
            tag,
            page: "1",
            cost_max: String(form.get("cost_max") ?? ""),
            participants_min: String(form.get("participants_min") ?? ""),
            duration_max: String(form.get("duration_max") ?? ""),
          });
        }}
      >
        <label className="search-wide">
          기관명
          <input
            type="search"
            placeholder="기관명을 입력해 주세요"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <label>
          지역
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="예: 서울"
          />
        </label>
        <label>
          리뷰 종류
          <select
            aria-label="리뷰 종류"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            <option value="">전체 경험</option>
            <option value="working">전현직 리뷰</option>
            <option value="training">실습 리뷰</option>
          </select>
        </label>
        <details
          className="advanced-filters"
          open={kind === "training" || Boolean(tag) || minScore !== "0"}
        >
          <summary>상세 조건 · 평점, 키워드, 실습</summary>
          <div className="advanced-filter-fields">
            <label>
              최소 평점
              <select
                aria-label="최소 평점"
                value={minScore}
                onChange={(e) => setMinScore(e.target.value)}
              >
                <option value="0">전체 평점</option>
                {[3, 4, 4.5].map((n) => (
                  <option key={n} value={n}>
                    {n}점 이상
                  </option>
                ))}
              </select>
            </label>
            <label>
              키워드
              <input
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="태그 정확히 입력"
              />
            </label>
            {kind === "training" &&
              [
                ["cost_max", "실습비 상한 (원)"],
                ["participants_min", "최소 실습 인원"],
                ["duration_max", "기간 상한 (시간)"],
              ].map(([name, label]) => (
                <label key={name + params.toString()}>
                  {label}
                  <input
                    type="number"
                    min={0}
                    name={name}
                    defaultValue={params.get(name) ?? ""}
                  />
                </label>
              ))}
          </div>
        </details>
        <button className="primary">검색</button>
        <button type="button" onClick={() => setParams({})}>
          초기화
        </button>
      </form>
      <p className="hint">
        <Link to="/institution-request">
          찾는 기관이 없나요? 등록 요청하기 →
        </Link>
      </p>
      <div className="result-toolbar">
        <p>
          검색 결과 <span className="hint">· 페이지당 최대 20개</span>
        </p>
        <label className="sort-control">
          정렬
          <select
            aria-label="기관 정렬"
            value={params.get("order") ?? "score"}
            onChange={(e) =>
              setParams({
                ...Object.fromEntries(params),
                order: e.target.value,
                page: "1",
              })
            }
          >
            <option value="score">평점 높은 순</option>
            <option value="reviews">리뷰 많은 순</option>
          </select>
        </label>
      </div>
      <AsyncState {...state} empty={state.data?.items.length === 0}>
        <div className="card-grid">
          {state.data?.items.map((i) => (
            <InstitutionCard key={i.id} item={i} />
          ))}
        </div>
        <nav className="pagination" aria-label="검색 결과 페이지">
          <button
            disabled={page <= 1}
            onClick={() =>
              setParams({
                ...Object.fromEntries(params),
                page: String(page - 1),
              })
            }
          >
            이전
          </button>
          <span aria-current="page">{page} 페이지</span>
          <button
            disabled={(state.data?.items.length ?? 0) < 20}
            onClick={() =>
              setParams({
                ...Object.fromEntries(params),
                page: String(page + 1),
              })
            }
          >
            다음
          </button>
        </nav>
      </AsyncState>
    </Page>
  );
}
export function ReviewCard({
  review,
  onChange,
}: {
  review: Review;
  onChange: () => void;
}) {
  const task = useTask();
  const { profile } = useAuth();
  const report = async () => {
    const reason = window.prompt("신고 사유를 5자 이상 입력해 주세요.");
    if (reason)
      await api.command("report", { type: "review", id: review.id, reason });
    return "신고를 접수했습니다.";
  };
  return (
    <article className="panel review">
      <div className="row-between">
        <span className="eyebrow">
          {review.kind === "working" ? "전현직 경험" : "실습 경험"} · ★{" "}
          {review.score}
        </span>
        <DateLabel value={review.created_at} />
      </div>
      <h3>{review.summary}</h3>
      <StatusBadge status={review.status} reason={review.moderation_reason} />
      {review.status !== "published" && (
        <p className="hint">{review.moderation_reason}</p>
      )}
      <div className="rating-grid">
        {ratings[review.kind].map(([key, label]) => (
          <span key={key}>
            <span className="rating-label">{label}</span>
            <meter
              min="0"
              max="5"
              value={review.ratings[key]}
              aria-label={`${label} ${review.ratings[key]}점`}
            />
            <strong>{review.ratings[key]}</strong>
          </span>
        ))}
      </div>
      {review.locked ? (
        <div className="locked">
          <p>직접 경험을 나누면 동료의 상세 리뷰도 읽을 수 있어요.</p>
          <Link to={profile ? "/reviews/new" : "/login"}>
            {profile ? "리뷰 작성하기" : "로그인하고 시작하기"} →
          </Link>
        </div>
      ) : (
        <>
          <h4>좋았던 점</h4>
          <p className="prose">{review.pros}</p>
          <h4>개선되면 좋을 점</h4>
          <p className="prose">{review.cons}</p>
        </>
      )}
      <div className="actions">
        <button
          disabled={!profile || task.busy}
          onClick={() =>
            void task.run(async () => {
              await api.command("like", {
                type: "review",
                id: review.id,
                liked: !review.liked,
              });
              onChange();
            })
          }
          aria-pressed={review.liked}
        >
          도움이 됐어요 {review.likes}
        </button>
        {profile && <button onClick={() => void task.run(report)}>신고</button>}
        {review.own && (
          <>
            <Link className="button" to={`/reviews/${review.id}/edit`}>
              수정
            </Link>
            <button
              onClick={() => {
                if (
                  window.confirm(
                    "리뷰를 삭제할까요? 연결된 경력과 작성 포인트도 정리됩니다.",
                  )
                )
                  void task.run(async () => {
                    await api.command("delete", {
                      type: "review",
                      id: review.id,
                    });
                    onChange();
                  });
              }}
            >
              삭제
            </button>
          </>
        )}
      </div>
      <Feedback error={task.error} message={task.message} />
    </article>
  );
}
export function InstitutionDetail() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const kind = (
    params.get("kind") === "training" ? "training" : "working"
  ) as Kind;
  const institution = useData<Institution>("institution", { id });
  const reviewPage = Number(params.get("page") ?? 1);
  const reviews = useData<Review[]>("reviews", {
    institution_id: id,
    kind,
    page: reviewPage,
  });
  return (
    <Page
      title={institution.data?.name ?? "기관 상세"}
      eyebrow="기관과 경험"
      actions={
        <Link
          className="button primary"
          to={`/reviews/new?institution=${id}&kind=${kind}`}
        >
          리뷰 작성
        </Link>
      }
    >
      <Link className="back-link" to="/institutions">
        ← 기관 목록으로
      </Link>
      <AsyncState {...institution} empty={!institution.data}>
        <section className="panel institution-summary">
          <div>
            <p>
              {institution.data?.city} {institution.data?.district}
            </p>
            <span className="summary-label">전체 평점</span>
            <strong className="big-score">
              ★ {Number(institution.data?.score ?? 0).toFixed(1)}
            </strong>
            <p>
              공개 리뷰 {institution.data?.review_count ?? 0}개 · 리뷰 수와 작성
              시점을 함께 확인해 주세요.
            </p>
            <div className="tags">
              {institution.data?.tags.map((t) => (
                <span key={t}>#{t}</span>
              ))}
            </div>
          </div>
        </section>
      </AsyncState>
      <div className="tabs" aria-label="리뷰 종류">
        {(["working", "training"] as Kind[]).map((k) => (
          <button
            key={k}
            aria-pressed={kind === k}
            onClick={() => setParams({ kind: k })}
          >
            {k === "working" ? "전현직 리뷰" : "실습 리뷰"}
          </button>
        ))}
      </div>
      <AsyncState {...reviews} empty={reviews.data?.length === 0}>
        <div className="stack">
          {reviews.data?.map((r) => (
            <ReviewCard key={r.id} review={r} onChange={reviews.reload} />
          ))}
        </div>
        <nav className="pagination" aria-label="리뷰 페이지">
          <button
            disabled={reviewPage <= 1}
            onClick={() => setParams({ kind, page: String(reviewPage - 1) })}
          >
            이전 리뷰
          </button>
          <span>{reviewPage} 페이지</span>
          <button
            disabled={(reviews.data?.length ?? 0) < 20}
            onClick={() => setParams({ kind, page: String(reviewPage + 1) })}
          >
            다음 리뷰
          </button>
        </nav>
      </AsyncState>
    </Page>
  );
}
export function ReviewEditor() {
  return (
    <MemberOnly>
      <ReviewForm />
    </MemberOnly>
  );
}
function ReviewForm() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const { refresh } = useAuth();
  const task = useTask();
  const [kind, setKind] = useState<Kind>(
      params.get("kind") === "training" ? "training" : "working",
    ),
    [institution, setInstitution] = useState(params.get("institution") ?? ""),
    [search, setSearch] = useState(""),
    [summary, setSummary] = useState(""),
    [pros, setPros] = useState(""),
    [cons, setCons] = useState(""),
    [scores, setScores] = useState<Record<string, number>>({
      growth: 3,
      leadership: 3,
      reward: 3,
      worth: 3,
      culture: 3,
      worklife: 3,
      recommend: 3,
      supervisor: 3,
    }),
    [details, setDetails] = useState<Record<string, string | number>>({
      start_date: "",
      end_date: "",
      role: "",
      year: String(new Date().getFullYear()),
      season: "",
      cost: 0,
      number_of_participants: 1,
      duration: 1,
    }),
    [tags, setTags] = useState("");
  const found = useData<{ items: Institution[] }>("institutions", {
    q: search,
  });
  const existing = useData<Review[]>("reviews", { id }, Boolean(id));
  useEffect(() => {
    const r = existing.data?.[0];
    if (r) {
      setKind(r.kind);
      setInstitution(String(r.institution_id));
      setSummary(r.summary);
      setPros(r.pros ?? "");
      setCons(r.cons ?? "");
      setScores(r.ratings);
      setDetails(r.details);
      setTags(r.tags.join(","));
    }
  }, [existing.data]);
  const field = (key: string, value: string) =>
    setDetails((d) => ({ ...d, [key]: value }));
  if (id && existing.loading)
    return (
      <Page title="리뷰 확인">
        <AsyncState {...existing}>{null}</AsyncState>
      </Page>
    );
  if (id && (existing.error || !existing.data?.[0] || !existing.data[0].own))
    return (
      <Page title="수정 권한 확인">
        <p className="notice">본인이 작성한 리뷰만 수정할 수 있습니다.</p>
        <Link to="/mypage?tab=reviews">내 리뷰로 돌아가기</Link>
      </Page>
    );
  return (
    <Page title={id ? "경험 수정" : "나의 경험 나누기"} eyebrow="리뷰 작성">
      <p className="notice">
        기관과 시기 등 정보의 조합으로 작성자가 추정될 수 있습니다.
        연락처·실명·구체적인 개인 사례는 적지 말아 주세요. 공개 전 검수가 필요할
        수 있어요.
      </p>
      <form
        className="panel editor"
        onSubmit={(e) => {
          e.preventDefault();
          void task.run(async () => {
            const values = Object.fromEntries(
              ratings[kind].map(([key]) => [key, scores[key]]),
            );
            const result = await api.command("save_review", {
              ...(id ? { id } : {}),
              kind,
              institution_id: Number(institution),
              summary,
              pros,
              cons,
              ratings: values,
              details,
              tags: tags
                .split(",")
                .map((x) => x.trim())
                .filter(Boolean),
            });
            await refresh();
            if (result.status === "published")
              nav(`/institutions/${institution}?kind=${kind}`);
            return (
              result.message ??
              "검수를 기다리고 있습니다. 마이페이지에서 상태를 확인해 주세요."
            );
          });
        }}
      >
        <h2>1. 기관과 경험</h2>
        <label>
          리뷰 종류
          <select
            value={kind}
            disabled={Boolean(id)}
            onChange={(e) => setKind(e.target.value as Kind)}
          >
            <option value="working">전현직 리뷰</option>
            <option value="training">실습 리뷰</option>
          </select>
        </label>
        <label>
          기관명 검색
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="기관명을 입력해 주세요"
          />
        </label>
        <label>
          기관 선택
          <select
            required
            value={institution}
            disabled={Boolean(id)}
            onChange={(e) => setInstitution(e.target.value)}
          >
            <option value="">기관을 선택해 주세요</option>
            {found.data?.items.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name} · {i.city} {i.district}
              </option>
            ))}
          </select>
        </label>
        {found.error && <p role="alert">{found.error}</p>}
        {kind === "working" ? (
          <div className="form-grid">
            <label>
              근무 시작일
              <input
                type="date"
                required
                value={details.start_date ?? ""}
                onChange={(e) => field("start_date", e.target.value)}
              />
            </label>
            <label>
              근무 종료일 (재직 중이면 비워 주세요)
              <input
                type="date"
                value={details.end_date ?? ""}
                onChange={(e) => field("end_date", e.target.value)}
              />
            </label>
            <label>
              직종
              <input
                required
                value={details.role ?? ""}
                onChange={(e) => field("role", e.target.value)}
              />
            </label>
          </div>
        ) : (
          <div className="form-grid">
            {[
              ["year", "실습 연도"],
              ["season", "실습 시기"],
              ["cost", "비용 (원)"],
              ["number_of_participants", "실습 인원"],
              ["duration", "실습 기간 (시간)"],
            ].map(([key, label]) => (
              <label key={key}>
                {label}
                <input
                  required
                  type={key === "season" ? "text" : "number"}
                  min={key === "cost" ? 0 : 1}
                  value={details[key] ?? ""}
                  onChange={(e) => field(key, e.target.value)}
                />
              </label>
            ))}
          </div>
        )}
        <h2>2. 항목별 평점</h2>
        <div className="form-grid">
          {ratings[kind].map(([key, label]) => (
            <label key={key}>
              {label}
              <select
                value={scores[key] ?? 3}
                onChange={(e) =>
                  setScores((s) => ({ ...s, [key]: Number(e.target.value) }))
                }
              >
                {[
                  ...new Set([
                    ...Array.from({ length: 9 }, (_, i) => 1 + i * 0.5),
                    scores[key] ?? 3,
                  ]),
                ]
                  .sort((a, b) => a - b)
                  .map((n) => (
                    <option key={n} value={n}>
                      {n}점
                    </option>
                  ))}
              </select>
            </label>
          ))}
        </div>
        <h2>3. 경험 정리</h2>
        <label>
          한 줄 요약
          <input
            required
            maxLength={120}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
        </label>
        <label>
          좋았던 점 (30~1,000자)
          <textarea
            aria-label="좋았던 점 (30~1,000자)"
            required
            minLength={30}
            maxLength={1000}
            value={pros}
            onChange={(e) => setPros(e.target.value)}
          />
          <small>{pros.length}/1,000</small>
        </label>
        <label>
          개선되면 좋을 점 (30~1,000자)
          <textarea
            aria-label="개선되면 좋을 점 (30~1,000자)"
            required
            minLength={30}
            maxLength={1000}
            value={cons}
            onChange={(e) => setCons(e.target.value)}
          />
          <small>{cons.length}/1,000</small>
        </label>
        <label>
          키워드 (쉼표로 구분)
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            maxLength={300}
          />
        </label>
        <Feedback error={task.error} message={task.message} />
        <div className="actions">
          <button className="primary" disabled={task.busy}>
            {task.busy ? "저장 중…" : "리뷰 등록"}
          </button>
          <Link to="/mypage">내 활동으로</Link>
        </div>
      </form>
    </Page>
  );
}
