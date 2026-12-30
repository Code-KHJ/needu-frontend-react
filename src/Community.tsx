import { useEffect, useRef, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { previewEnabled } from "./staging";
import { api } from "./api";
import { useAuth, useData, useTask } from "./hooks";
import { categories, type Post, type Comment, type Grant } from "./types";
import {
  Page,
  AsyncState,
  Feedback,
  StatusBadge,
  DateLabel,
  MemberOnly,
  RichText,
  Attachment,
  Pagination,
  Icon,
} from "./ui";
export function PostCard({ post }: { post: Post }) {
  return (
    <Link className="post-card" to={`/community/${post.id}`}>
      <div className="row-between">
        <span className={`category-pill ${post.category}`}>
          {categories[post.category]}
          {post.featured ? " · 추천" : ""}
        </span>
        <DateLabel value={post.created_at} />
      </div>
      <h2>{post.title}</h2>
      {post.excerpt && <p>{post.excerpt}</p>}
      <div className="row-between hint">
        <span>{post.writer}</span>
        <span>
          공감 {post.likes} · 댓글 {post.comments ?? 0}
          {post.accepted_comment_id ? " · 답변 채택" : ""}
        </span>
      </div>
      <StatusBadge status={post.status} reason={post.moderation_reason} />
    </Link>
  );
}
export function Community({ notice = false }: { notice?: boolean }) {
  const [params, setParams] = useSearchParams();
  const category = notice ? "notice" : (params.get("category") ?? "");
  const [q, setQ] = useState(params.get("q") ?? "");
  const [unanswered, setUnanswered] = useState(
    params.get("unanswered") === "true",
  );
  useEffect(() => {
    setQ(params.get("q") ?? "");
    setUnanswered(params.get("unanswered") === "true");
  }, [params]);
  const page = Number(params.get("page") ?? 1);
  const posts = useData<Post[]>("posts", {
    category,
    q: params.get("q") ?? "",
    unanswered: params.get("unanswered") === "true",
    page,
  });
  return (
    <Page
      title={notice ? "공지사항" : "동료와 나누는 이야기"}
      eyebrow={notice ? "NEEDU 소식" : "커뮤니티"}
      actions={
        !notice ? (
          <Link className="button primary" to="/write">
            이야기 쓰기
          </Link>
        ) : undefined
      }
    >
      <p className="page-description">
        {notice
          ? "서비스의 새로운 소식과 이용 안내를 확인하세요."
          : "작은 질문부터 현장의 노하우까지, 서로의 경험으로 함께 답을 찾아요."}
      </p>
      {params.get("legacy_filter_notice") && (
        <p className="notice">
          이전 주소의 주제·인기·조회 정렬은 자동 변환하지 않았습니다. 현재
          목록은 최신 글과 추천 글을 기준으로 보여드립니다.
        </p>
      )}
      {!notice && (
        <div className="tabs">
          {["", "free", "question"].map((c) => (
            <button
              key={c}
              aria-pressed={category === c}
              onClick={() =>
                setParams({
                  ...Object.fromEntries(params),
                  category: c,
                  page: "1",
                })
              }
            >
              {c ? categories[c] : "전체 이야기"}
            </button>
          ))}
        </div>
      )}
      <form
        className="panel search-inline"
        onSubmit={(e) => {
          e.preventDefault();
          setParams({ ...Object.fromEntries(params), q, page: "1" });
        }}
      >
        <label>
          이야기 검색
          <input
            type="search"
            placeholder="궁금한 주제나 제목"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <button className="primary">검색</button>
        {category === "question" && (
          <label className="check">
            <input
              type="checkbox"
              checked={unanswered}
              onChange={(e) => {
                setUnanswered(e.target.checked);
                setParams({
                  ...Object.fromEntries(params),
                  unanswered: String(e.target.checked),
                  page: "1",
                });
              }}
            />
            답변을 기다리는 질문
          </label>
        )}
      </form>
      <AsyncState {...posts} empty={posts.data?.length === 0}>
        <div className="stack community-feed">
          {posts.data?.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
        <nav className="pagination" aria-label="게시글 페이지">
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
          <span>{page} 페이지</span>
          <button
            disabled={(posts.data?.length ?? 0) < 20}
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
export function PostDetail() {
  const { id } = useParams();
  const post = useData<Post>("post", { id });
  const [commentPage, setCommentPage] = useState(1);
  const comments = useData<Comment[]>("comments", {
    post_id: id,
    page: commentPage,
  });
  const { profile } = useAuth();
  const task = useTask();
  const [body, setBody] = useState(""),
    [parent, setParent] = useState<string | null>(null),
    [editing, setEditing] = useState<string | null>(null);
  const nav = useNavigate();
  const refresh = () => {
    post.reload();
    comments.reload();
  };
  const report = (type: string, target: string) =>
    void task.run(async () => {
      const reason = window.prompt("신고 사유를 5자 이상 입력해 주세요.");
      if (!reason) return;
      await api.command("report", { type, id: target, reason });
      return "신고를 접수했습니다. 운영자가 확인하겠습니다.";
    });
  return (
    <Page title={post.data?.title ?? "이야기 보기"} eyebrow="커뮤니티">
      <AsyncState {...post} empty={!post.data}>
        {post.data && (
          <article className="panel">
            <div className="row-between">
              <span>
                {categories[post.data.category]} · {post.data.writer}
              </span>
              <DateLabel value={post.data.created_at} />
            </div>
            <StatusBadge
              status={post.data.status}
              reason={post.data.moderation_reason}
            />
            {post.data.status !== "published" && (
              <p className="notice">
                {post.data.moderation_reason} · 본인과 운영자에게만 보입니다.
              </p>
            )}
            <RichText text={post.data.body} />
            <div className="stack">
              {post.data.attachments?.map((path) => (
                <Attachment key={path} path={path} />
              ))}
            </div>
            <div className="actions">
              <button
                disabled={!profile || task.busy}
                aria-pressed={post.data.liked}
                onClick={() =>
                  void task.run(async () => {
                    await api.command("like", {
                      type: "post",
                      id,
                      liked: !post.data!.liked,
                    });
                    refresh();
                  })
                }
              >
                공감 {post.data.likes}
              </button>
              {profile && (
                <button
                  aria-pressed={Boolean(post.data.disliked)}
                  onClick={() =>
                    void task.run(async () => {
                      await api.command("like", {
                        type: "post",
                        id,
                        reaction: "dislike",
                        liked: !post.data!.disliked,
                      });
                      refresh();
                    })
                  }
                >
                  다른 의견 {post.data.dislikes ?? 0}
                </button>
              )}
              {profile?.admin && (
                <button
                  onClick={() =>
                    void task.run(async () => {
                      await api.command("admin_feature", {
                        id,
                        featured: !post.data!.featured,
                      });
                      refresh();
                    })
                  }
                >
                  {post.data.featured ? "추천 해제" : "주간 추천"}
                </button>
              )}
              {profile && (
                <button onClick={() => report("post", id!)}>신고</button>
              )}
              {(post.data.own || profile?.admin) && (
                <>
                  <Link className="button" to={`/community/${id}/edit`}>
                    수정
                  </Link>
                  <button
                    onClick={() => {
                      if (window.confirm("이야기를 삭제할까요?"))
                        void task.run(async () => {
                          await api.command("delete", { type: "post", id });
                          nav("/community");
                        });
                    }}
                  >
                    삭제
                  </button>
                </>
              )}
            </div>
          </article>
        )}
      </AsyncState>
      <h2 className="section-title">댓글과 답변</h2>
      <AsyncState {...comments} empty={comments.data?.length === 0}>
        <div className="stack">
          {comments.data?.map((c) => (
            <article
              className={`panel comment ${c.parent_id ? "reply" : ""}`}
              key={c.id}
            >
              <div className="row-between">
                <strong>
                  {c.writer}
                  {post.data?.accepted_comment_id === c.id && (
                    <span className="badge">채택된 답변</span>
                  )}
                </strong>
                <DateLabel value={c.created_at} />
              </div>
              {c.parent_id && <span className="hint">답글</span>}
              <RichText text={c.body} />
              <StatusBadge status={c.status} reason={c.moderation_reason} />
              <div className="actions">
                {profile && (
                  <>
                    <button
                      onClick={() => {
                        setParent(c.id);
                        setEditing(null);
                        setBody("");
                        document.getElementById("comment-input")?.focus();
                      }}
                    >
                      답글
                    </button>
                    <button
                      aria-pressed={c.liked}
                      onClick={() =>
                        void task.run(async () => {
                          await api.command("like", {
                            type: "comment",
                            id: c.id,
                            liked: !c.liked,
                          });
                          comments.reload();
                        })
                      }
                    >
                      공감 {c.likes}
                    </button>
                    <button
                      aria-pressed={Boolean(c.disliked)}
                      onClick={() =>
                        void task.run(async () => {
                          await api.command("like", {
                            type: "comment",
                            id: c.id,
                            reaction: "dislike",
                            liked: !c.disliked,
                          });
                          comments.reload();
                        })
                      }
                    >
                      다른 의견 {c.dislikes ?? 0}
                    </button>
                    <button onClick={() => report("comment", c.id)}>
                      신고
                    </button>
                  </>
                )}
                {c.own && (
                  <>
                    <button
                      onClick={() => {
                        setEditing(c.id);
                        setBody(c.body);
                        setParent(c.parent_id);
                        document.getElementById("comment-input")?.focus();
                      }}
                    >
                      수정
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm("댓글을 삭제할까요?"))
                          void task.run(async () => {
                            await api.command("delete", {
                              type: "comment",
                              id: c.id,
                            });
                            refresh();
                          });
                      }}
                    >
                      삭제
                    </button>
                  </>
                )}
                {post.data?.own &&
                  post.data.category === "question" &&
                  !c.own &&
                  c.status === "published" && (
                    <button
                      onClick={() =>
                        void task.run(async () => {
                          await api.command("accept", {
                            post_id: id,
                            comment_id:
                              post.data?.accepted_comment_id === c.id
                                ? null
                                : c.id,
                          });
                          refresh();
                        })
                      }
                    >
                      {post.data.accepted_comment_id === c.id
                        ? "채택 취소"
                        : "답변 채택"}
                    </button>
                  )}
              </div>
            </article>
          ))}
        </div>
        <nav className="pagination" aria-label="댓글 페이지">
          <button
            disabled={commentPage <= 1}
            onClick={() => setCommentPage((n) => n - 1)}
          >
            이전 댓글
          </button>
          <span>{commentPage} 페이지</span>
          <button
            disabled={(comments.data?.length ?? 0) < 200}
            onClick={() => setCommentPage((n) => n + 1)}
          >
            다음 댓글
          </button>
        </nav>
      </AsyncState>
      {profile && post.data?.status === "published" ? (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            void task.run(async () => {
              const result = await api.command("save_comment", {
                ...(editing ? { id: editing } : {}),
                post_id: id,
                parent_id: parent,
                body,
              });
              setBody("");
              setParent(null);
              setEditing(null);
              refresh();
              return result.message ?? "댓글을 등록했습니다.";
            });
          }}
        >
          <label htmlFor="comment-input">
            {editing
              ? "댓글 수정"
              : parent
                ? "답글 남기기"
                : "경험과 답변 나누기"}
          </label>
          <textarea
            id="comment-input"
            required
            maxLength={3000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <div className="actions">
            <button className="primary" disabled={task.busy}>
              댓글 등록
            </button>
            {(parent || editing) && (
              <button
                type="button"
                onClick={() => {
                  setParent(null);
                  setEditing(null);
                  setBody("");
                }}
              >
                취소
              </button>
            )}
          </div>
        </form>
      ) : !profile ? (
        <p className="notice">
          <Link to={`/login?next=${encodeURIComponent("/community/" + id)}`}>
            로그인
          </Link>
          하고 이야기에 함께해 주세요.
        </p>
      ) : null}
      <Feedback error={task.error} message={task.message} />
    </Page>
  );
}
export function PostEditor() {
  return (
    <MemberOnly>
      <PostForm />
    </MemberOnly>
  );
}
function PostForm() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { profile, refresh } = useAuth();
  const existing = useData<Post>("post", { id }, Boolean(id));
  const [category, setCategory] = useState(params.get("category") ?? "free"),
    [topic, setTopic] = useState(""),
    [title, setTitle] = useState(""),
    [body, setBody] = useState(""),
    [attachments, setAttachments] = useState<string[]>([]);
  const task = useTask();
  const upload = useTask();
  const nav = useNavigate();
  const bodyInput = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);
  const format = (before: string, after = "") => {
    const el = bodyInput.current;
    const start = el?.selectionStart ?? body.length;
    const end = el?.selectionEnd ?? start;
    setBody(
      body.slice(0, start) +
        before +
        body.slice(start, end) +
        after +
        body.slice(end),
    );
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + before.length, end + before.length);
    });
  };
  const draftKey = `needu-draft:${profile?.id}:${id ?? "new"}`;
  useEffect(() => {
    const p = existing.data;
    if (p) {
      setCategory(p.category);
      setTopic(p.topic);
      setTitle(p.title);
      setBody(p.body);
      setAttachments(p.attachments ?? []);
    }
  }, [existing.data]);
  if (id && existing.loading)
    return (
      <Page title="이야기 확인">
        <AsyncState {...existing}>{null}</AsyncState>
      </Page>
    );
  if (
    id &&
    (existing.error ||
      !existing.data ||
      (!existing.data.own && !profile?.admin))
  )
    return (
      <Page title="수정 권한 확인">
        <p className="notice">본인이 작성한 이야기만 수정할 수 있습니다.</p>
        <Link to="/community">목록으로 돌아가기</Link>
      </Page>
    );
  return (
    <Page
      title={id ? "이야기 수정" : "동료에게 이야기 나누기"}
      eyebrow="커뮤니티 작성"
    >
      <p className="notice">
        실명·연락처·개인 사례를 제외해 주세요. 스크립트 형식은 차단하고
        개인정보·위협 표현 등은 운영자가 확인합니다. 검수 장애가 생기면 대기
        상태로 안내합니다.
      </p>
      <form
        className="panel editor"
        onSubmit={(e) => {
          e.preventDefault();
          void task.run(async () => {
            const result = await api.command("save_post", {
              ...(id ? { id } : {}),
              category,
              topic,
              title,
              body,
              attachments,
            });
            try {
              sessionStorage.removeItem(draftKey);
            } catch {
              /* Saving the post does not depend on browser storage. */
            }
            await refresh();
            if (result.id) nav(`/community/${result.id}`);
            return result.message;
          });
        }}
      >
        <div className="form-grid">
          <label>
            게시판
            <select
              value={category}
              disabled={Boolean(id)}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="free">자유 이야기</option>
              <option value="question">질문과 답변</option>
              {profile?.admin && (
                <>
                  <option value="notice">공지사항</option>
                  <option value="proposal">공모 정보</option>
                </>
              )}
            </select>
          </label>
          <label>
            주제
            <input
              maxLength={60}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="실무, 커리어, 실습 등"
            />
          </label>
        </div>
        <label>
          제목
          <input
            required
            maxLength={150}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <div className="actions editor-tools" role="group" aria-label="글 서식">
          <button type="button" onClick={() => format("**", "**")}>
            굵게
          </button>
          <button type="button" onClick={() => format("\n- ")}>
            목록
          </button>
          <button type="button" onClick={() => format("[", "](https://)")}>
            링크
          </button>
          <button
            type="button"
            aria-pressed={preview}
            onClick={() => setPreview(!preview)}
          >
            {preview ? "미리보기 닫기" : "미리보기"}
          </button>
        </div>
        <label>
          이야기
          <textarea
            ref={bodyInput}
            aria-label="이야기"
            className="large"
            required
            maxLength={20000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <small>{body.length.toLocaleString()}/20,000</small>
        </label>
        <p className="hint">
          굵게·목록·표 등 Markdown 서식을 사용할 수 있어요. HTML은 실행하지
          않습니다.
        </p>
        {preview && (
          <section className="panel" aria-label="이야기 미리보기">
            <RichText text={body || "작성한 내용이 여기에 보여요."} />
          </section>
        )}
        <label>
          첨부파일 (이미지·PDF, 최대 10MB, 10개)
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            disabled={upload.busy || attachments.length >= 10}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (file.size > 10485760) {
                upload.setMessage("파일은 10MB 이내로 선택해 주세요.");
                return;
              }
              void upload.run(async () => {
                const saved = await api.upload(file, "community");
                setAttachments((a) => [...a, saved.path]);
                return "파일을 첨부했습니다.";
              });
            }}
          />
        </label>
        <ul>
          {attachments.map((path) => (
            <li key={path}>
              첨부파일 · {path.split("/").pop()}{" "}
              <button
                type="button"
                onClick={() =>
                  setAttachments((a) => a.filter((p) => p !== path))
                }
              >
                제외
              </button>
            </li>
          ))}
        </ul>
        <Feedback error={upload.error} message={upload.message} />
        <div className="draft-actions">
          <button
            type="button"
            onClick={() => {
              try {
                sessionStorage.setItem(
                  draftKey,
                  JSON.stringify({ category, topic, title, body }),
                );
                task.setMessage(
                  "이 탭에 임시 저장했습니다. 공용 기기에서는 저장하지 마세요.",
                );
              } catch {
                task.setMessage(
                  "브라우저 저장 공간을 사용할 수 없습니다. 작성 중인 내용을 따로 보관해 주세요.",
                );
              }
            }}
          >
            이 탭에 임시 저장
          </button>
          <button
            type="button"
            onClick={() => {
              try {
                const draft = JSON.parse(
                  sessionStorage.getItem(draftKey) ?? "null",
                );
                if (draft) {
                  setCategory(draft.category);
                  setTopic(draft.topic);
                  setTitle(draft.title);
                  setBody(draft.body);
                } else task.setMessage("임시 저장된 내용이 없습니다.");
              } catch {
                task.setMessage("임시 저장을 읽지 못했습니다.");
              }
            }}
          >
            임시 저장 불러오기
          </button>
        </div>
        <Feedback error={task.error} message={task.message} />
        <div className="actions">
          <button className="primary" disabled={task.busy || upload.busy}>
            {task.busy ? "저장 중…" : "이야기 등록"}
          </button>
          <Link to="/community">목록으로</Link>
        </div>
      </form>
    </Page>
  );
}
export function Grants() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const page = Math.max(1, Number(params.get("page")) || 1);
  const state = useData<Grant[]>("grants", { q: params.get("q") ?? "", page });
  return (
    <Page title="새로운 기회를 찾는 공모 정보" eyebrow="공모 정보">
      <p className="notice">
        공개 출처에서 모은 정보입니다. 신청 자격·일정·변경 사항은 원문에서
        확인해 주세요. 수집이 지연된 출처는 목록에 늦게 반영될 수 있어요.
      </p>
      <form
        className="panel search-inline"
        onSubmit={(e) => {
          e.preventDefault();
          setParams({ q });
        }}
      >
        <label>
          공모 정보 검색
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="사업명이나 주최 기관"
          />
        </label>
        <button className="primary">검색</button>
      </form>
      <AsyncState {...state} empty={state.data?.length === 0}>
        <div className="card-grid">
          {state.data?.map((g) => (
            <article className="panel grant-card" key={g.id}>
              <div className="grant-card-top">
                <span className="grant-mini-icon">
                  <Icon name="calendar" size={25} />
                </span>
                <span className="category-pill">
                  {g.deadline ? "일정 확인" : "마감일 확인 필요"}
                </span>
              </div>
              <span className="eyebrow">{g.organizer}</span>
              <h2>{g.title}</h2>
              <p>마감 {g.deadline ?? "원문 확인"}</p>
              <p className="hint">
                수집·게시 <DateLabel value={g.published_at} />
              </p>
              {previewEnabled ? (
                <button
                  className="button"
                  disabled
                  title="합성 공고의 원문 링크는 제공하지 않습니다"
                >
                  합성 공고 · 원문 연결 없음
                </button>
              ) : (
                <a
                  className="button"
                  href={g.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  원문에서 확인 ↗
                </a>
              )}
            </article>
          ))}
        </div>
      </AsyncState>
      <Pagination
        label="공모 정보 페이지"
        page={page}
        hasNext={(state.data?.length ?? 0) >= 30}
        onPage={(n) => setParams({ q: params.get("q") ?? "", page: String(n) })}
      />
    </Page>
  );
}
