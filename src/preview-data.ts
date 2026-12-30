/** Explicitly fabricated public fixtures. Never imports accounts, tokens or local write-demo state. */
import type { Institution, Review, Post, Comment, Grant } from "./types";
const stamp = "2026-12-28T03:00:00Z";
export const previewInstitutions: Institution[] = [
  {
    id: 101,
    name: "가온마을종합사회복지관",
    city: "서울",
    district: "마포구",
    tags: ["성장", "협력", "수퍼비전"],
    score: 4.3,
    review_count: 12,
  },
  {
    id: 102,
    name: "온기지역아동센터",
    city: "경기",
    district: "수원시",
    tags: ["소통", "일과 삶"],
    score: 4.5,
    review_count: 8,
  },
  {
    id: 103,
    name: "이음노인복지관",
    city: "부산",
    district: "연제구",
    tags: ["교육", "성장"],
    score: 4.1,
    review_count: 6,
  },
  {
    id: 104,
    name: "다온장애인복지관",
    city: "서울",
    district: "은평구",
    tags: ["협력", "교육"],
    score: 4.0,
    review_count: 5,
  },
  {
    id: 105,
    name: "서로청소년센터",
    city: "인천",
    district: "남동구",
    tags: ["수퍼비전"],
    score: 3.8,
    review_count: 3,
  },
  {
    id: 106,
    name: "푸름가족센터",
    city: "대전",
    district: "서구",
    tags: ["소통", "성장"],
    score: 0,
    review_count: 0,
  },
];
export const previewReviews: Review[] = [
  {
    id: "preview-working-1",
    institution_id: 101,
    kind: "working",
    ratings: {
      growth: 4.5,
      leadership: 4,
      reward: 3.5,
      worth: 5,
      culture: 4.5,
      worklife: 4,
    },
    score: 4.3,
    summary: "함께 고민하는 동료가 있어 든든했어요",
    pros: null,
    cons: null,
    tags: ["협력"],
    details: {},
    status: "published",
    moderation_reason: "",
    created_at: stamp,
    own: false,
    locked: true,
    likes: 7,
    liked: false,
  },
  {
    id: "preview-training-1",
    institution_id: 101,
    kind: "training",
    ratings: { growth: 4.5, worth: 4.5, recommend: 4, supervisor: 5 },
    score: 4.5,
    summary: "실무와 이론을 연결해 볼 수 있었던 실습",
    pros: null,
    cons: null,
    tags: ["수퍼비전"],
    details: {},
    status: "published",
    moderation_reason: "",
    created_at: "2026-12-26T03:00:00Z",
    own: false,
    locked: true,
    likes: 4,
    liked: false,
  },
  {
    id: "preview-working-2",
    institution_id: 102,
    kind: "working",
    ratings: {
      growth: 4.5,
      leadership: 4.5,
      reward: 4,
      worth: 5,
      culture: 4.5,
      worklife: 4.5,
    },
    score: 4.5,
    summary: "아이들의 변화가 일의 보람으로 이어져요",
    pros: null,
    cons: null,
    tags: ["소통"],
    details: {},
    status: "published",
    moderation_reason: "",
    created_at: "2026-12-25T03:00:00Z",
    own: false,
    locked: true,
    likes: 3,
    liked: false,
  },
  {
    id: "preview-training-2",
    institution_id: 103,
    kind: "training",
    ratings: { growth: 4, worth: 4.5, recommend: 4, supervisor: 4 },
    score: 4.1,
    summary: "지역의 이야기를 가까이서 배우는 시간",
    pros: null,
    cons: null,
    tags: ["교육"],
    details: {},
    status: "published",
    moderation_reason: "",
    created_at: "2026-12-23T03:00:00Z",
    own: false,
    locked: true,
    likes: 2,
    liked: false,
  },
];
export const previewPosts: Post[] = [
  {
    id: "preview-post-1",
    category: "question",
    topic: "실무",
    title: "처음 맡은 사례회의, 어떤 순서로 준비하시나요?",
    body: "새로운 업무를 맡으며 회의 자료를 어떻게 구성할지 고민하고 있어요.\n\n**사례 개요 → 함께 논의할 질문 → 다음 계획** 순서로 정리해 보려 합니다. 동료 여러분은 어떤 방식이 도움이 되셨나요?\n\n※ 개인 사례나 실명 없이 만든 합성 게시글입니다.",
    excerpt:
      "사례 개요부터 논의할 질문까지, 처음 준비하는 회의의 흐름이 궁금해요.",
    writer: "새싹동료",
    own: false,
    status: "published",
    moderation_reason: "",
    created_at: stamp,
    likes: 14,
    liked: false,
    comments: 2,
    featured: true,
    attachments: [],
    accepted_comment_id: null,
  },
  {
    id: "preview-post-2",
    category: "free",
    topic: "커리어",
    title: "입사 첫 달, 질문을 잘 정리하는 나만의 방법",
    body: "하루에 궁금했던 것을 짧게 적고, 비슷한 질문끼리 묶어 동료에게 물어보니 도움이 됐어요.\n\n- 먼저 확인한 내용\n- 아직 헷갈리는 부분\n- 함께 결정할 점\n\n작은 기록이 다음 주의 나에게도 도움이 되더라고요. 합성 예시 이야기입니다.",
    excerpt:
      "먼저 확인한 내용과 함께 결정할 점을 나눠 적으니 질문이 더 또렷해졌어요.",
    writer: "기록하는봄",
    own: false,
    status: "published",
    moderation_reason: "",
    created_at: "2026-12-27T03:00:00Z",
    likes: 9,
    liked: false,
    comments: 3,
    featured: false,
    attachments: [],
    accepted_comment_id: null,
  },
  {
    id: "preview-post-3",
    category: "question",
    topic: "실습",
    title: "실습일지에 배운 점을 구체적으로 담으려면?",
    body: "활동을 나열하는 것보다 배운 점을 정리하고 싶어요. 관찰한 사실과 느낀 점을 나누어 적는 방법을 연습 중입니다. 동료들의 팁이 궁금합니다.\n\n이 글은 합성 자료입니다.",
    excerpt: "활동 기록을 넘어 내가 관찰하고 배운 것을 남기고 싶어요.",
    writer: "느린성장",
    own: false,
    status: "published",
    moderation_reason: "",
    created_at: "2026-12-26T03:00:00Z",
    likes: 5,
    liked: false,
    comments: 0,
    featured: false,
    attachments: [],
    accepted_comment_id: null,
  },
  {
    id: "preview-post-4",
    category: "free",
    topic: "일상",
    title: "이번 주 동료에게 고마웠던 순간",
    body: "작은 질문에도 함께 고민해 준 동료 덕분에 한 주를 잘 마무리했습니다. 서로에게 힘이 되는 순간을 기록해 두려고 해요.\n\n실제 인물과 무관한 합성 자료입니다.",
    excerpt: "서로의 작은 도움이 현장의 하루를 더 단단하게 만들어 주네요.",
    writer: "오늘도함께",
    own: false,
    status: "published",
    moderation_reason: "",
    created_at: "2026-12-24T03:00:00Z",
    likes: 11,
    liked: false,
    comments: 1,
    featured: false,
    attachments: [],
    accepted_comment_id: null,
  },
  {
    id: "preview-notice",
    category: "notice",
    topic: "서비스 안내",
    title: "NEEDU 화면 미리보기 이용 안내",
    body: "이 공간은 실제 서비스 컴포넌트를 합성 자료로 살펴보는 화면입니다. 기관명·별점·리뷰 수·게시글·공고는 모두 예시이며 실제 기관에 대한 평가가 아닙니다.\n\n검색과 화면 이동만 제공하며 가입·작성·발송·외부 링크는 연결하지 않습니다.",
    excerpt: "실제 서비스 화면을 안전하게 둘러보세요.",
    writer: "NEEDU",
    own: false,
    status: "published",
    moderation_reason: "",
    created_at: stamp,
    likes: 0,
    liked: false,
    comments: 0,
    featured: false,
    attachments: [],
    accepted_comment_id: null,
  },
];
const previewComments: Comment[] = [
  {
    id: "preview-comment-1",
    post_id: "preview-post-1",
    parent_id: null,
    body: "회의에서 함께 결정할 질문을 먼저 적어보면 준비할 자료를 추리는 데 도움이 됐어요. 합성 답변입니다.",
    writer: "함께배움",
    own: false,
    status: "published",
    moderation_reason: "",
    created_at: stamp,
    likes: 3,
    liked: false,
  },
  {
    id: "preview-comment-2",
    post_id: "preview-post-1",
    parent_id: null,
    body: "지난 회의의 다음 계획을 먼저 확인하는 습관도 추천해요. 합성 답변입니다.",
    writer: "기록하는봄",
    own: false,
    status: "published",
    moderation_reason: "",
    created_at: stamp,
    likes: 1,
    liked: false,
  },
];
export const previewGrants: Grant[] = [
  {
    id: "preview-grant-1",
    source: "합성 출처",
    title: "지역의 연결을 만드는 돌봄 활동 지원사업",
    organizer: "예시 나눔재단",
    url: "",
    deadline: "2027-01-20",
    announced_date: "2026-12-28",
    published_at: stamp,
  },
  {
    id: "preview-grant-2",
    source: "합성 출처",
    title: "청년 사회복지사 배움과 성장 프로그램",
    organizer: "예시 성장재단",
    url: "",
    deadline: "2027-01-15",
    announced_date: "2026-12-27",
    published_at: stamp,
  },
  {
    id: "preview-grant-3",
    source: "합성 출처",
    title: "우리 동네 생활복지 아이디어 공모",
    organizer: "예시 함께센터",
    url: "",
    deadline: "2027-02-05",
    announced_date: "2026-12-26",
    published_at: stamp,
  },
  {
    id: "preview-grant-4",
    source: "합성 출처",
    title: "사회복지 현장 기록과 연구 지원",
    organizer: "예시 기록재단",
    url: "",
    deadline: null,
    announced_date: "2026-12-25",
    published_at: stamp,
  },
];
export function readPreview(
  resource: string,
  params: Record<string, unknown> = {},
): unknown {
  const q = String(params.q ?? "").toLocaleLowerCase(),
    page = Math.max(1, Number(params.page) || 1);
  const slice = <T>(items: T[], size = 20) =>
    items.slice((page - 1) * size, page * size);
  switch (resource) {
    case "me":
      return null;
    case "institutions": {
      const byKind: Record<string, Record<number, [number, number]>> = {
        working: {
          101: [4.2, 8],
          102: [4.5, 6],
          103: [4, 4],
          104: [4, 5],
          105: [3.8, 1],
          106: [0, 0],
        },
        training: {
          101: [4.5, 4],
          102: [4.5, 2],
          103: [4.3, 2],
          104: [0, 0],
          105: [3.8, 2],
          106: [0, 0],
        },
      };
      const items = previewInstitutions
        .map((item) => {
          const sample = byKind[String(params.kind)]?.[item.id];
          return sample
            ? { ...item, score: sample[0], review_count: sample[1] }
            : item;
        })
        .filter(
          (i) =>
            i.name.toLocaleLowerCase().includes(q) &&
            (!params.city || i.city === params.city) &&
            (!params.tag || i.tags.includes(String(params.tag))) &&
            i.score >= Number(params.min_score ?? 0) &&
            (!(
              params.kind === "training" &&
              (params.cost_max ||
                params.participants_min ||
                params.duration_max)
            ) ||
              (i.id === 101 &&
                Number(params.cost_max || 100000) >= 50000 &&
                Number(params.participants_min || 0) <= 5 &&
                Number(params.duration_max || 1000) >= 160)),
        )
        .sort((a, b) =>
          params.order === "reviews"
            ? b.review_count - a.review_count
            : b.score - a.score,
        );
      return { items: slice(items), page };
    }
    case "institution":
      return (
        previewInstitutions.find((i) => i.id === Number(params.id)) ?? null
      );
    case "reviews":
      return slice(
        previewReviews.filter(
          (r) =>
            (!params.institution_id ||
              r.institution_id === Number(params.institution_id)) &&
            (!params.kind || r.kind === params.kind) &&
            (!params.id || r.id === params.id),
        ),
      );
    case "posts":
      return slice(
        previewPosts.filter(
          (p) =>
            (params.category
              ? p.category === params.category
              : p.category !== "notice") &&
            (!params.nickname || p.writer === params.nickname) &&
            (!params.unanswered || p.comments === 0) &&
            (p.title + p.body).toLocaleLowerCase().includes(q),
        ),
      );
    case "post":
      return previewPosts.find((p) => p.id === params.id) ?? null;
    case "comments":
      return slice(
        previewComments.filter((c) => c.post_id === params.post_id),
        200,
      );
    case "grants":
      return slice(
        previewGrants.filter((g) =>
          (g.title + g.organizer).toLocaleLowerCase().includes(q),
        ),
        30,
      );
    case "public_profile":
      return previewPosts.some((p) => p.writer === params.nickname)
        ? { nickname: params.nickname, points: 0, avatar_path: null }
        : null;
    case "public_comments":
      return slice(
        previewComments
          .filter((c) => c.writer === params.nickname)
          .map((c) => ({
            ...c,
            title: previewPosts.find((p) => p.id === c.post_id)?.title,
          })),
      );
    case "legacy":
      return null;
    default:
      throw Error("미리보기에서 제공하지 않는 읽기 화면입니다.");
  }
}
