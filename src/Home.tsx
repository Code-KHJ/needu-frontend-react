import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useData } from "./hooks";
import type { Institution, Post, Grant, Review, Kind } from "./types";
import { AsyncState, Icon, DateLabel } from "./ui";
import { InstitutionCard } from "./Catalog";
import { PostCard } from "./Community";
export default function Home() {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<Kind | "">("");
  const nav = useNavigate();
  const institutions = useData<{ items: Institution[] }>("institutions", {
    order: "reviews",
    kind,
  });
  const posts = useData<Post[]>("posts", { exclude_retired: true });
  const reviews = useData<Review[]>("reviews", { kind });
  const grants = useData<Grant[]>("grants");
  return (
    <>
      <section className="home-search-section" aria-labelledby="home-title">
        <h1 id="home-title">기관을 고르기 전, 동료의 경험부터.</h1>
        <p>전현직·실습 리뷰로 기관을 살펴보고, 현장의 이야기를 나눠보세요.</p>
        <form
          className="home-search"
          onSubmit={(e) => {
            e.preventDefault();
            nav(`/institutions?q=${encodeURIComponent(q)}`);
          }}
        >
          <Icon name="search" size={19} />
          <label className="sr-only" htmlFor="home-search">
            기관명 검색
          </label>
          <input
            id="home-search"
            type="search"
            placeholder="궁금한 기관명을 검색하세요"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button className="primary">기관 찾기</button>
        </form>
        <div className="home-search-links">
          <span>바로 찾기</span>
          <Link to="/institutions?kind=working">전현직 리뷰</Link>
          <Link to="/institutions?kind=training">실습 리뷰</Link>
          <span className="link-separator" />
          <Link to="/institutions?city=서울">서울</Link>
          <Link to="/institutions?city=경기">경기</Link>
          <Link to="/institutions?city=부산">부산</Link>
        </div>
      </section>
      <div className="discovery-layout">
        <div className="discovery-main">
          <section className="directory-section">
            <div className="section-heading">
              <h2>기관·리뷰</h2>
              <Link to="/institutions">전체 기관 보기 →</Link>
            </div>
            <div
              className="home-kind-tabs"
              role="group"
              aria-label="홈 리뷰 종류"
            >
              {(
                [
                  ["", "전체"],
                  ["working", "전현직"],
                  ["training", "실습"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  aria-pressed={kind === value}
                  onClick={() => setKind(value)}
                >
                  {label}
                </button>
              ))}
              <span>리뷰 많은 순</span>
            </div>
            <AsyncState
              {...institutions}
              empty={institutions.data?.items.length === 0}
            >
              <div className="institution-list">
                {institutions.data?.items.slice(0, 3).map((item) => (
                  <InstitutionCard key={item.id} item={item} />
                ))}
              </div>
            </AsyncState>
          </section>
          <section className="recent-review-section">
            <div className="section-heading">
              <h2>최근 등록된 리뷰</h2>
              <Link to={`/institutions${kind ? `?kind=${kind}` : ""}`}>
                리뷰 더 보기 →
              </Link>
            </div>
            <AsyncState {...reviews} empty={reviews.data?.length === 0}>
              <div className="review-teasers">
                {reviews.data?.slice(0, 4).map((review) => (
                  <Link
                    key={review.id}
                    to={`/institutions/${review.institution_id}?kind=${review.kind}`}
                  >
                    <span className="category-pill">
                      {review.kind === "working" ? "전현직" : "실습"}
                    </span>
                    <div className="review-teaser-copy">
                      <h3>{review.summary}</h3>
                      <div className="review-teaser-meta">
                        <span>
                          {institutions.data?.items.find(
                            (i) => i.id === review.institution_id,
                          )?.name ?? "기관 리뷰"}
                        </span>
                        <DateLabel value={review.created_at} />
                      </div>
                    </div>
                    <strong className="score">★ {review.score}</strong>
                  </Link>
                ))}
              </div>
            </AsyncState>
          </section>
        </div>
        <aside className="discovery-aside" aria-label="동료 이야기와 공모">
          <section>
            <div className="section-heading">
              <h2>커뮤니티</h2>
              <Link to="/community">전체 보기 →</Link>
            </div>
            <AsyncState {...posts} empty={posts.data?.length === 0}>
              <div className="home-post-list">
                {posts.data?.slice(0, 3).map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            </AsyncState>
          </section>
          <section>
            <div className="section-heading">
              <h2>공모 정보</h2>
              <Link to="/grants">전체 보기 →</Link>
            </div>
            <AsyncState {...grants} empty={grants.data?.length === 0}>
              <div className="home-grant-list">
                {grants.data?.slice(0, 3).map((grant) => (
                  <Link
                    key={grant.id}
                    to={`/grants?q=${encodeURIComponent(grant.title)}`}
                  >
                    <span>{grant.organizer}</span>
                    <strong>{grant.title}</strong>
                    <small>마감 {grant.deadline ?? "원문 확인"}</small>
                  </Link>
                ))}
              </div>
            </AsyncState>
          </section>
        </aside>
      </div>
      <section className="contribute">
        <div>
          <h2>직접 경험한 기관의 이야기를 들려주세요.</h2>
          <p>나의 경험이 다음 동료에게 도움이 됩니다.</p>
        </div>
        <Link className="button" to="/reviews/new">
          리뷰 작성하기 →
        </Link>
      </section>
    </>
  );
}
