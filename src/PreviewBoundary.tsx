import { Link } from "react-router-dom";
import { Page, Icon } from "./ui";
export function previewRouteAllowed(path: string) {
  return (
    path === "/" ||
    /^\/institutions(?:\/\d+)?\/?$/.test(path) ||
    /^\/community(?:\/(?:free|question|preview-post-[1-4]|preview-notice))?\/?$/.test(
      path,
    ) ||
    [
      "/grants",
      "/notice",
      "/policies",
      "/about",
      "/chat",
      "/service-ended",
      "/needuchat",
      "/needu-chat",
    ].includes(path) ||
    /^\/users\/[^/]+$/.test(path)
  );
}
export function PreviewRestricted() {
  return (
    <Page title="둘러보기만 제공하는 화면이에요" eyebrow="안전한 화면 미리보기">
      <section className="state panel preview-restricted">
        <Icon name="lock" size={32} />
        <h2>회원 기능은 별도 테스트 중입니다.</h2>
        <p>
          지금은 실제 서비스 화면을 합성 자료로 둘러볼 수 있어요.
          <br />
          가입·로그인·작성·파일·메일·문자는 연결하지 않았습니다.
        </p>
        <div className="actions">
          <Link className="button primary" to="/institutions">
            기관·리뷰 둘러보기
          </Link>
          <Link className="button" to="/community">
            커뮤니티 둘러보기
          </Link>
        </div>
      </section>
    </Page>
  );
}
