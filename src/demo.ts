import type {
  Institution,
  Review,
  Post,
  Comment,
  Profile,
  Grant,
  CommandResult,
} from "./types";
export const demoEnabled =
  import.meta.env.DEV && import.meta.env.VITE_LOCAL_DEMO === "true";
const memberId = "10000000-0000-4000-8000-000000000001";
const stamp = "2026-12-25T00:00:00Z";
const savedEmail = demoEnabled
  ? sessionStorage.getItem("needu-demo-account")
  : null;
let signedIn = Boolean(savedEmail);
let isAdmin = savedEmail === "admin@example.invalid";
const listeners = new Set<() => void>();
const institutions: Institution[] = [
  {
    id: 1,
    name: "합성 푸른마을종합사회복지관",
    city: "서울",
    district: "종로구",
    tags: ["성장", "협력"],
    score: 4.2,
    review_count: 2,
  },
  {
    id: 2,
    name: "합성 함께하는지역아동센터",
    city: "경기",
    district: "수원시",
    tags: ["수퍼비전"],
    score: 4.5,
    review_count: 1,
  },
  {
    id: 3,
    name: "합성 이음노인복지관",
    city: "부산",
    district: "연제구",
    tags: [],
    score: 0,
    review_count: 0,
  },
];
const reviews: Review[] = [
  {
    id: "20000000-0000-4000-8000-000000000001",
    institution_id: 1,
    kind: "working",
    ratings: {
      growth: 4.5,
      leadership: 4,
      reward: 3.5,
      worth: 5,
      culture: 4,
      worklife: 4,
    },
    score: 4.2,
    summary: "동료와 함께 배우며 성장하는 경험",
    pros: "동료와 사례를 논의하고 새로운 실무를 배울 기회가 충분했습니다.",
    cons: "일정이 겹치는 시기에 업무 분배를 더 체계적으로 하면 좋겠습니다.",
    tags: ["성장"],
    details: {},
    status: "published",
    moderation_reason: "기본 규칙 확인 완료",
    created_at: stamp,
    own: false,
    locked: true,
    likes: 3,
    liked: false,
  },
];
const posts: Post[] = [
  {
    id: "30000000-0000-4000-8000-000000000001",
    category: "question",
    topic: "실무",
    title: "처음 사례회의를 준비할 때 무엇부터 살펴보면 좋을까요?",
    body: "동료와 처음으로 사례회의를 준비합니다. 자료 정리와 논의 순서를 고민하고 있어요. 경험을 나눠 주세요.",
    writer: "합성 동료",
    own: false,
    status: "published",
    moderation_reason: "기본 규칙 확인 완료",
    created_at: stamp,
    likes: 2,
    liked: false,
    comments: 1,
    attachments: [],
    accepted_comment_id: null,
  },
  {
    id: "30000000-0000-4000-8000-000000000002",
    category: "free",
    topic: "커리어",
    title: "한 해를 돌아보며, 동료에게 배운 작은 습관",
    body: "하루가 끝나기 전 배운 점을 한 줄씩 남기고 있습니다. 여러분은 어떤 기록을 남기고 있나요?",
    writer: "합성 기록자",
    own: false,
    status: "published",
    moderation_reason: "기본 규칙 확인 완료",
    created_at: stamp,
    likes: 4,
    liked: false,
    comments: 0,
    attachments: [],
    accepted_comment_id: null,
  },
];
const comments: Comment[] = [
  {
    id: "40000000-0000-4000-8000-000000000001",
    post_id: posts[0].id,
    parent_id: null,
    body: "회의 목적과 질문을 먼저 정리하면 준비 범위를 좁히는 데 도움이 되었어요.",
    writer: "합성 동료",
    own: false,
    status: "published",
    moderation_reason: "기본 규칙 확인 완료",
    created_at: stamp,
    likes: 1,
    liked: false,
  },
];
const grants: Grant[] = [
  {
    id: "50000000-0000-4000-8000-000000000001",
    source: "bokji",
    title: "합성 지역사회 돌봄 지원사업",
    organizer: "합성 공익재단",
    url: "https://www.bokji.net/",
    deadline: "2027-01-20",
    announced_date: "2026-12-24",
    published_at: stamp,
  },
];
let profile: Profile = {
  id: memberId,
  nickname: "테스트 회원",
  avatar_path: null,
  email: savedEmail ?? "member@example.invalid",
  phone: null,
  email_verified: true,
  phone_verified: false,
  admin: isAdmin,
  contributor: false,
  policy_accepted: true,
  marketing_email: false,
  marketing_sms: false,
  comment_notifications: true,
  points: 0,
  careers: [],
  point_log: [],
  notifications: [],
};
const classify = (text: string) =>
  /010[- ]?\d{3,4}[- ]?\d{4}/.test(text)
    ? ("pending" as const)
    : ("published" as const);
export const demo = {
  listen(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  async login(email: string) {
    signedIn = true;
    sessionStorage.setItem("needu-demo-account", email);
    isAdmin = email === "admin@example.invalid";
    profile = { ...profile, email, admin: isAdmin };
    listeners.forEach((fn) => fn());
  },
  async logout() {
    signedIn = false;
    sessionStorage.removeItem("needu-demo-account");
    listeners.forEach((fn) => fn());
  },
  async read(
    resource: string,
    params: Record<string, unknown> = {},
  ): Promise<unknown> {
    const own = (x: { own: boolean }) => !params.mine || x.own;
    const visible = (x: { own: boolean; status: string }) =>
      x.status === "published" || (signedIn && x.own) || isAdmin;
    switch (resource) {
      case "institutions":
        return {
          items: institutions.filter(
            (i) =>
              i.name.includes(String(params.q ?? "")) &&
              (!params.city || i.city === params.city) &&
              (!params.tag || i.tags.includes(String(params.tag))) &&
              i.score >= Number(params.min_score ?? 0),
          ),
          page: Number(params.page ?? 1),
        };
      case "institution":
        return institutions.find((i) => i.id === Number(params.id)) ?? null;
      case "reviews":
        return reviews
          .filter(
            (r) =>
              visible(r) &&
              own(r) &&
              (!params.id || r.id === params.id) &&
              (!params.kind || r.kind === params.kind) &&
              (!params.institution_id ||
                r.institution_id === Number(params.institution_id)),
          )
          .map((r) => ({
            ...r,
            locked: !signedIn || !profile.contributor,
            pros: signedIn && profile.contributor ? r.pros : null,
            cons: signedIn && profile.contributor ? r.cons : null,
          }));
      case "posts":
        return posts.filter(
          (p) =>
            visible(p) &&
            own(p) &&
            (!params.category || p.category === params.category) &&
            p.title.includes(String(params.q ?? "")),
        );
      case "post":
        return posts.find((p) => p.id === params.id && visible(p)) ?? null;
      case "comments":
        return comments.filter(
          (c) => c.post_id === params.post_id && visible(c),
        );
      case "grants":
        return grants.filter((g) => g.title.includes(String(params.q ?? "")));
      case "me":
        return signedIn ? profile : null;
      case "settings":
        return { phone_policy: "optional", moderation: "rules" };
      case "activity":
        return {
          point_log: profile.point_log,
          notifications: profile.notifications,
        };
      case "public_profile":
        return { nickname: params.nickname, points: 20, avatar_path: null };
      case "public_comments":
        return comments
          .filter((c) => c.writer === params.nickname)
          .map((c) => ({
            ...c,
            title: posts.find((p) => p.id === c.post_id)?.title ?? "이야기",
          }));
      case "legacy":
        return null;
      case "admin":
        if (!isAdmin) throw new Error("관리자 권한이 필요합니다");
        return {
          members: [],
          institution_requests: [],
          missing_sources: [],
          delivery_failures: [],
          reports: [],
          pending: [...posts, ...reviews]
            .filter((p) => p.status !== "published")
            .map((p) => ({
              id: p.id,
              type: "institution_id" in p ? "review" : "post",
              title: "title" in p ? p.title : p.summary,
              body: "body" in p ? p.body : p.pros,
              status: p.status,
              reason: p.moderation_reason,
            })),
          jobs: [],
          account_requests: [],
        };
      default:
        throw new Error("데모에서 지원하지 않는 조회입니다");
    }
  },
  async command(
    action: string,
    data: Record<string, unknown>,
  ): Promise<CommandResult> {
    if (!signedIn) throw new Error("로그인이 필요합니다");
    const id = String(data.id ?? crypto.randomUUID());
    switch (action) {
      case "profile":
        profile = { ...profile, ...data } as Profile;
        break;
      case "save_post": {
        const old = posts.find((p) => p.id === id);
        if (old && !old.own && !isAdmin)
          throw new Error("본인 게시글만 수정할 수 있습니다");
        const p = {
          ...data,
          id,
          writer: profile.nickname,
          own: true,
          status: classify(String(data.body)),
          moderation_reason: "기본 규칙 확인 완료",
          created_at: stamp,
          likes: 0,
          liked: false,
          attachments: data.attachments ?? [],
          accepted_comment_id: null,
        } as Post;
        if (old) Object.assign(old, p);
        else posts.unshift(p);
        profile.contributor = p.status === "published" || profile.contributor;
        return {
          id,
          status: p.status,
          message:
            p.status === "pending"
              ? "개인정보 포함 가능성으로 확인 중입니다"
              : "게시되었습니다",
        };
      }
      case "save_review": {
        const old = reviews.find((r) => r.id === id);
        if (old && !old.own) throw new Error("본인 리뷰만 수정할 수 있습니다");
        const ratings = data.ratings as Record<string, number>;
        const r = {
          ...data,
          id,
          score:
            Math.round(
              (Object.values(ratings).reduce((a, b) => a + b, 0) /
                Object.keys(ratings).length) *
                10,
            ) / 10,
          own: true,
          status: "published",
          moderation_reason: "기본 규칙 확인 완료",
          created_at: stamp,
          likes: 0,
          liked: false,
          locked: false,
        } as Review;
        if (old) Object.assign(old, r);
        else reviews.unshift(r);
        profile.contributor = true;
        profile.points = 20;
        return { id, status: "published", message: "리뷰가 게시되었습니다" };
      }
      case "save_comment": {
        const old = comments.find((c) => c.id === id);
        const c = {
          ...data,
          id,
          own: true,
          writer: profile.nickname,
          created_at: stamp,
          status: classify(String(data.body)),
          moderation_reason: "기본 규칙 확인 완료",
          likes: 0,
          liked: false,
          parent_id: data.parent_id ?? null,
        } as Comment;
        if (old) Object.assign(old, c);
        else comments.push(c);
        return { id, status: c.status, message: "댓글을 등록했습니다" };
      }
      case "like": {
        const list =
          data.type === "review"
            ? reviews
            : data.type === "post"
              ? posts
              : comments;
        const target = list.find((x) => x.id === id);
        if (target && data.reaction === "dislike") {
          const item = target as Post | Comment;
          const disliked = Boolean(data.liked);
          item.dislikes =
            (item.dislikes ?? 0) +
            (disliked && !item.disliked
              ? 1
              : !disliked && item.disliked
                ? -1
                : 0);
          item.disliked = disliked;
          if (disliked && item.liked) {
            item.liked = false;
            item.likes--;
          }
          break;
        }
        if (target) {
          const liked = Boolean(data.liked);
          target.likes +=
            liked && !target.liked ? 1 : !liked && target.liked ? -1 : 0;
          target.liked = liked;
        }
        break;
      }
      case "delete": {
        const target = [...reviews, ...posts, ...comments].find(
          (x) => x.id === id,
        );
        if (!target?.own && !isAdmin)
          throw new Error("본인 자료만 삭제할 수 있습니다");
        if (target) target.status = "deleted";
        break;
      }
      case "accept": {
        const post = posts.find((p) => p.id === data.post_id);
        if (!post?.own) throw new Error("질문 작성자만 채택할 수 있습니다");
        post.accepted_comment_id = String(data.comment_id ?? "") || null;
        break;
      }
      case "admin_moderate":
        if (!isAdmin) throw new Error("관리자 권한이 필요합니다");
        {
          const target = [...reviews, ...posts, ...comments].find(
            (x) => x.id === id,
          );
          if (target) {
            target.status = data.status as Post["status"];
            target.moderation_reason = String(data.reason);
          }
        }
        break;
      case "admin_institution":
        if (!isAdmin) throw new Error("관리자 권한이 필요합니다");
        institutions.push({
          id: institutions.length + 1,
          name: String(data.name),
          city: String(data.city ?? ""),
          district: String(data.district ?? ""),
          score: 0,
          review_count: 0,
          tags: [],
        });
        break;
      case "request_institution":
        return { ok: true, message: "합성 기관 등록 요청을 접수했습니다" };
      case "admin_member":
        if (!isAdmin) throw new Error("관리자 권한이 필요합니다");
        break;
      case "report":
      case "admin_report":
      case "admin_retry_job":
      case "admin_feature":
      case "notification_read":
        break;
      case "request_deletion":
        return { ok: true, message: "합성 계정의 탈퇴 요청을 접수했습니다" };
      default:
        throw new Error("데모에서 지원하지 않는 작업입니다");
    }
    return { ok: true };
  },
};
