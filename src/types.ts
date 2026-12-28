export type Kind = "working" | "training";
export type Status = "published" | "pending" | "blocked" | "deleted";
export interface Institution {
  id: number;
  name: string;
  city: string;
  district: string;
  tags: string[];
  score: number;
  review_count: number;
}
export interface Review {
  id: string;
  institution_id: number;
  kind: Kind;
  ratings: Record<string, number>;
  score: number;
  summary: string;
  pros: string | null;
  cons: string | null;
  tags: string[];
  details: Record<string, string | number>;
  status: Status;
  moderation_reason: string;
  created_at: string;
  own: boolean;
  locked: boolean;
  likes: number;
  liked: boolean;
}
export interface Post {
  id: string;
  category: string;
  topic: string;
  title: string;
  body: string;
  excerpt?: string;
  writer: string;
  own: boolean;
  status: Status;
  moderation_reason: string;
  created_at: string;
  likes: number;
  liked: boolean;
  comments?: number;
  featured?: boolean;
  dislikes?: number;
  disliked?: boolean;
  attachments: string[];
  accepted_comment_id: string | null;
}
export interface Comment {
  id: string;
  post_id: string;
  parent_id: string | null;
  body: string;
  writer: string;
  own: boolean;
  status: Status;
  moderation_reason: string;
  created_at: string;
  likes: number;
  liked: boolean;
  dislikes?: number;
  disliked?: boolean;
}
export interface Grant {
  id: string;
  source: string;
  title: string;
  organizer: string;
  url: string;
  deadline: string | null;
  announced_date: string | null;
  published_at: string;
}
export interface Profile {
  id: string;
  nickname: string;
  avatar_path: string | null;
  email: string;
  phone: string | null;
  email_verified: boolean;
  phone_verified: boolean;
  phone_required?: boolean;
  admin: boolean;
  contributor: boolean;
  policy_accepted: boolean;
  marketing_email: boolean;
  marketing_sms: boolean;
  comment_notifications: boolean;
  points: number;
  careers: {
    id: string;
    institution_id: number;
    start_date: string;
    end_date: string | null;
    role: string;
  }[];
  point_log: { amount: number; reason: string; created_at: string }[];
  notifications: {
    id: string;
    title: string;
    path: string;
    read_at: string | null;
    created_at: string;
  }[];
}
export interface CommandResult {
  id?: string;
  status?: Status;
  message?: string;
  ok?: boolean;
}
export const ratings = {
  working: [
    ["growth", "성장 가능성"],
    ["leadership", "리더십"],
    ["reward", "급여·복지"],
    ["worth", "일의 가치"],
    ["culture", "조직 문화"],
    ["worklife", "일과 삶의 균형"],
  ],
  training: [
    ["growth", "성장 가능성"],
    ["worth", "일의 가치"],
    ["recommend", "추천 의향"],
    ["supervisor", "수퍼비전"],
  ],
} as const;
export const categories: Record<string, string> = {
  free: "자유 이야기",
  question: "질문과 답변",
  proposal: "공모 정보",
  notice: "공지사항",
};
export const statusText: Record<Status, string> = {
  published: "게시됨",
  pending: "검수 대기",
  blocked: "검수 보류",
  deleted: "삭제됨",
};
