import ReactMarkdown, { type Components, type Options } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github.css";

const EXTERNAL_URL = /^https?:\/\//;

const markdownComponents: Components = {
  a: ({ href, children }) => {
    const isExternal = Boolean(href) && EXTERNAL_URL.test(href ?? "");
    if (!isExternal) return <a href={href}>{children}</a>;
    return (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
        <span className="sr-only"> (se abre en una pestaña nueva)</span>
      </a>
    );
  },
  img: ({ src, alt }) => (
    <img src={src} alt={alt ?? ""} loading="lazy" className="max-w-full h-auto" />
  ),
  table: ({ children }) => (
    <div
      className="overflow-x-auto"
      role="region"
      aria-label="Tabla desplazable"
      tabIndex={0}
    >
      <table>{children}</table>
    </div>
  ),
};

const REMARK_PLUGINS: Options["remarkPlugins"] = [remarkGfm];
const REHYPE_PLUGINS: Options["rehypePlugins"] = [[rehypeHighlight, { detect: false }]];

interface ArticleReaderProps {
  content: string;
}

const ArticleReader = ({ content }: ArticleReaderProps) => (
  <div className="prose max-w-none font-sans prose-headings:font-mono prose-code:font-mono prose-pre:font-mono prose-pre:border prose-pre:border-separator prose-a:underline prose-code:before:content-none prose-code:after:content-none">
    <ReactMarkdown
      remarkPlugins={REMARK_PLUGINS}
      rehypePlugins={REHYPE_PLUGINS}
      components={markdownComponents}
    >
      {content}
    </ReactMarkdown>
  </div>
);

export default ArticleReader;
