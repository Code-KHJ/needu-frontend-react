import { useState } from "react";

// Public, read-only design preview. No Auth provider, API calls, forms or persistence.
const sections = ["기관·리뷰", "공모 정보", "커뮤니티"] as const;
export default function StagingPreview() {
  const [section, setSection] = useState<(typeof sections)[number]>(
    sections[0],
  );
  const [detail, setDetail] = useState(false);
  return (
    <>
      <div className="demo-banner" role="note">
        합성 자료로 보는 화면 미리보기 · 실제 기관·후기·공고가 아닙니다.
      </div>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="/" aria-label="NEEDU 준비 안내">
            <img src="/logo.png" alt="NEEDU" />
          </a>
          <nav aria-label="미리보기 메뉴" className="preview-nav">
            {sections.map((name) => (
              <button
                key={name}
                aria-pressed={section === name}
                onClick={() => {
                  setSection(name);
                  setDetail(false);
                }}
              >
                {name}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="page">
        <section className="preview-hero">
          <span className="hint">NEEDU · 사회복지의 경험을 연결합니다</span>
          <h1>
            다음 선택에 도움이 되는
            <br />
            동료의 경험을 만나보세요.
          </h1>
          <p>
            기관과 리뷰를 살펴보고, 공모 정보와 현장의 이야기를 한곳에서
            확인하세요.
          </p>
        </section>
        <p className="notice">
          이 화면은 디자인 확인용입니다. 로그인·작성·가입·전송 기능과 실제
          데이터는 연결하지 않았습니다. 개인정보를 입력하는 칸이 없습니다.
        </p>
        <section aria-labelledby="preview-section">
          <h2 id="preview-section">{section}</h2>
          {section === "기관·리뷰" && (
            <>
              <p className="hint">
                지역과 분야를 비교하고 기관의 근무 경험을 살펴보는 화면입니다.
              </p>
              <div className="preview-grid">
                {[
                  {
                    name: "미리보기 가온복지관",
                    area: "서울 · 종합사회복지관",
                    score: "4.2",
                    tags: "성장 · 협력",
                  },
                  {
                    name: "미리보기 온기아동센터",
                    area: "경기 · 지역아동센터",
                    score: "4.5",
                    tags: "수퍼비전 · 소통",
                  },
                ].map((item) => (
                  <article className="preview-card" key={item.name}>
                    <span className="hint">합성 기관</span>
                    <h3>{item.name}</h3>
                    <p>{item.area}</p>
                    <p>
                      평점 {item.score} / 5{" "}
                      <span className="hint">· 예시 리뷰 2개</span>
                    </p>
                    <p className="hint">{item.tags}</p>
                    <button
                      className="button"
                      onClick={() => setDetail((x) => !x)}
                      aria-expanded={detail}
                    >
                      리뷰 예시 보기
                    </button>
                  </article>
                ))}
              </div>
              {detail && (
                <article
                  className="preview-card"
                  role="region"
                  aria-label="합성 리뷰 예시"
                >
                  <h3>서로 배우며 일할 수 있었어요</h3>
                  <p>
                    정기적인 사례 논의와 동료의 피드백이 도움이 됐습니다. 업무
                    공유 방식은 조금 더 정리되면 좋겠습니다.
                  </p>
                  <p className="hint">
                    작성자·평가·내용 모두 화면 확인용 합성 자료입니다.
                  </p>
                </article>
              )}
            </>
          )}
          {section === "공모 정보" && (
            <div className="preview-grid">
              <article className="preview-card">
                <span className="hint">합성 공고 · 모집 예정</span>
                <h3>지역 돌봄 아이디어 지원사업</h3>
                <p>
                  지원 분야, 신청 대상과 마감일을 한눈에 비교하는 화면입니다.
                </p>
                <p className="hint">실제 모집·신청 링크는 제공하지 않습니다.</p>
              </article>
              <article className="preview-card">
                <span className="hint">합성 공고 · 예시</span>
                <h3>청년 사회복지사 성장 프로그램</h3>
                <p>교육과 협업 기회를 모아 탐색하는 화면입니다.</p>
              </article>
            </div>
          )}
          {section === "커뮤니티" && (
            <div className="preview-grid">
              <article className="preview-card">
                <span className="hint">합성 질문 · 예시 댓글 3개</span>
                <h3>처음 맡은 사례회의, 어떻게 준비하시나요?</h3>
                <p>현장의 질문과 경험을 주고받는 화면입니다.</p>
              </article>
              <article className="preview-card">
                <span className="hint">합성 이야기 · 예시</span>
                <h3>이번 주 동료에게 배운 작은 팁</h3>
                <p>
                  작성·댓글·추천은 실제 합성 회원 테스트를 마친 뒤 별도로
                  연결합니다.
                </p>
              </article>
            </div>
          )}
        </section>
        <p>
          <a className="button" href="/">
            테스트 환경 준비 안내로
          </a>
        </p>
      </main>
      <footer className="site-footer">
        <strong>NEEDU 화면 미리보기</strong>
        <p>실제 서비스 개방과 운영 자료 이전은 별도 검증 후 진행합니다.</p>
      </footer>
    </>
  );
}
