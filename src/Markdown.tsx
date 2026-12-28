import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { retiredLink, contentUrl } from "./content";
export default function MarkdownView({ text }: { text: string }) {
  return (
    <div className="prose">
      <Markdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        urlTransform={contentUrl}
        components={{
          a: ({ href, children }) =>
            retiredLink(href ?? "") ? (
              <span>[운영 종료된 니쥬챗 연결]</span>
            ) : !href ? (
              <span>{children}</span>
            ) : (
              <a
                href={href}
                target={href.startsWith("/") ? undefined : "_blank"}
                rel="noopener noreferrer"
              >
                {children}
              </a>
            ),
          img: ({ alt }) => <span>[{alt || "이미지"}: 첨부파일에서 확인]</span>,
        }}
      >
        {text}
      </Markdown>
    </div>
  );
}
