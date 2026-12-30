import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useData } from "./hooks";
import type { Institution, Post, Grant, Review } from "./types";
import { AsyncState, Icon } from "./ui";
import { InstitutionCard } from "./Catalog";
import { PostCard } from "./Community";
export default function Home() {
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const institutions = useData<{ items: Institution[] }>("institutions", {
    order: "reviews",
  });
  const posts = useData<Post[]>("posts", { exclude_retired: true });
  const reviews = useData<Review[]>("reviews");
  const grants = useData<Grant[]>("grants");
  const spotlight = institutions.data?.items[0];
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="accent-line" />
            사회복지의 다음 경험을 함께
          </p>
          <h1>
            더 나은 선택은
            <br />
            <em>서로의 경험</em>에서
            <br className="hero-line" /> 시작돼요.
          </h1>
          <p className="hero-description">
            어떤 곳에서, 누구와, 어떻게 일할지.
            <br />
            먼저 경험한 동료의 이야기가 좋은 출발점이 됩니다.
          </p>
          <form
            className="hero-search"
            onSubmit={(e) => {
              e.preventDefault();
              nav(`/institutions?q=${encodeURIComponent(q)}`);
            }}
          >
            <Icon name="search" />
            <label className="sr-only" htmlFor="home-search">
              기관명 검색
            </label>
            <input
              id="home-search"
              type="search"
              placeholder="궁금한 기관을 찾아보세요"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <button className="primary">기관 찾기</button>
          </form>
          <div className="inline-links">
            <span>어떤 경험이 궁금하세요?</span>
            <Link to="/institutions?kind=working">
              전현직 리뷰 <Icon name="arrow" size={14} />
            </Link>
            <Link to="/institutions?kind=training">
              실습 리뷰 <Icon name="arrow" size={14} />
            </Link>
          </div>
        </div>
        <div className="hero-story">
          <span className="hero-story-kicker">A BETTER NEXT STEP</span>
          <h2>
            나에게 맞는 곳을,
            <br />
            동료의 시선으로.
          </h2>
          {spotlight ? (
            <Link
              className="spotlight-card"
              to={`/institutions/${spotlight.id}`}
            >
              <span className="spotlight-icon">
                <Icon name="building" size={28} />
              </span>
              <span>
                <small>
                  {spotlight.city} · {spotlight.district}
                </small>
                <strong>{spotlight.name}</strong>
                <span className="spotlight-score">
                  ★ {Number(spotlight.score).toFixed(1)}{" "}
                  <small>· 리뷰 {spotlight.review_count}개</small>
                </span>
              </span>
              <Icon name="arrow" />
            </Link>
          ) : (
            <div className="hero-story-note">
              <Icon name="book" size={28} />
              <p>
                일과 실습의 경험을
                <br />
                한곳에서 차근차근 살펴보세요.
              </p>
            </div>
          )}
          <div className="story-caption">
            <span className="tiny-avatars" aria-hidden="true">
              <span>가</span>
              <span>나</span>
              <span>다</span>
            </span>
            <p>
              경험이 모여,
              <br />
              <strong>다음 선택의 기준이 됩니다.</strong>
            </p>
          </div>
        </div>
      </section>
      <nav className="service-shortcuts" aria-label="경험 빠르게 찾기">
        {[
          {
            to: "/institutions?kind=working",
            icon: "building" as const,
            title: "전현직 리뷰",
            text: "기관의 일과 문화",
          },
          {
            to: "/institutions?kind=training",
            icon: "book" as const,
            title: "실습 리뷰",
            text: "첫 현장을 준비한다면",
          },
          {
            to: "/grants",
            icon: "calendar" as const,
            title: "공모 정보",
            text: "현장에 필요한 새 기회",
          },
          {
            to: "/community",
            icon: "chat" as const,
            title: "동료의 이야기",
            text: "질문부터 작은 일상까지",
          },
        ].map((x) => (
          <Link key={x.to} to={x.to}>
            <span className="shortcut-icon">
              <Icon name={x.icon} size={23} />
            </span>
            <span>
              <strong>{x.title}</strong>
              <small>{x.text}</small>
            </span>
            <Icon name="arrow" size={17} />
          </Link>
        ))}
      </nav>
      <section className="home-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">기관을 알아가는 첫걸음</p>
            <h2>동료의 경험이 모인 곳</h2>
            <p className="section-description">
              별점과 함께 리뷰 수와 작성 시점도 살펴보세요.
            </p>
          </div>
          <Link to="/institutions">
            전체 기관 보기 <Icon name="arrow" size={16} />
          </Link>
        </div>
        <AsyncState
          {...institutions}
          empty={institutions.data?.items.length === 0}
        >
          <div className="card-grid">
            {institutions.data?.items.slice(0, 3).map((i) => (
              <InstitutionCard key={i.id} item={i} />
            ))}
          </div>
        </AsyncState>
      </section>
      <section className="home-section latest-reviews">
        <div className="section-heading">
          <div>
            <p className="eyebrow">먼저 경험한 동료의 한마디</p>
            <h2>새로 나눈 경험</h2>
          </div>
          <Link to="/institutions">
            리뷰 더 보기 <Icon name="arrow" size={16} />
          </Link>
        </div>
        <AsyncState {...reviews} empty={reviews.data?.length === 0}>
          <div className="review-teasers">
            {reviews.data?.slice(0, 4).map((r) => (
              <Link
                key={r.id}
                to={`/institutions/${r.institution_id}?kind=${r.kind}`}
              >
                <span className="row-between">
                  <span className="category-pill">
                    {r.kind === "working" ? "전현직" : "실습"}
                  </span>
                  <strong className="score">★ {r.score}</strong>
                </span>
                <h3>{r.summary}</h3>
                <span className="hint">
                  {institutions.data?.items.find(
                    (i) => i.id === r.institution_id,
                  )?.name ?? "기관 리뷰"}
                </span>
                <span className="teaser-bottom">
                  경험 살펴보기 <Icon name="arrow" size={16} />
                </span>
              </Link>
            ))}
          </div>
        </AsyncState>
      </section>
      <div className="home-editorial">
        <section>
          <div className="section-heading">
            <div>
              <p className="eyebrow">현장의 질문, 함께 찾는 답</p>
              <h2>동료의 이야기</h2>
            </div>
            <Link to="/community">
              전체 보기 <Icon name="arrow" size={16} />
            </Link>
          </div>
          <AsyncState {...posts} empty={posts.data?.length === 0}>
            <div className="home-post-list">
              {posts.data?.slice(0, 3).map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </AsyncState>
        </section>
        <section>
          <div className="section-heading">
            <div>
              <p className="eyebrow">다음 가능성을 열어보세요</p>
              <h2>눈여겨볼 공모 정보</h2>
            </div>
            <Link to="/grants">
              전체 보기 <Icon name="arrow" size={16} />
            </Link>
          </div>
          <AsyncState {...grants} empty={grants.data?.length === 0}>
            <div className="home-grant-list">
              {grants.data?.slice(0, 3).map((g) => (
                <Link
                  key={g.id}
                  to={`/grants?q=${encodeURIComponent(g.title)}`}
                >
                  <span className="grant-mini-icon">
                    <Icon name="calendar" size={22} />
                  </span>
                  <span>
                    <small>{g.organizer}</small>
                    <strong>{g.title}</strong>
                    <small>마감 {g.deadline ?? "원문 확인"}</small>
                  </span>
                  <Icon name="arrow" size={16} />
                </Link>
              ))}
            </div>
          </AsyncState>
        </section>
      </div>
      <section className="contribute">
        <span className="contribute-icon">
          <Icon name="book" size={34} />
        </span>
        <div>
          <p className="eyebrow">경험은 나눌수록 더 큰 힘이 되니까</p>
          <h2>당신의 이야기가 누군가의 첫걸음이 됩니다.</h2>
          <p>직접 경험한 기관과 실습지의 이야기를 나눠 주세요.</p>
        </div>
        <Link className="button primary" to="/reviews/new">
          경험 나누기 <Icon name="arrow" size={16} />
        </Link>
      </section>
    </>
  );
}
