import { tv } from "tailwind-variants";
import type { Article } from "../../../types/article";
import { formatArticleDate } from "../../../utils/formatArticleDate";

const listStyles = tv({
  base: "mx-auto w-full max-w-3xl space-y-3 overflow-auto p-4",
});

const itemButtonStyles = tv({
  base: "block w-full rounded-lg border border-footer-dark/40 bg-card-background p-4 text-left transition-shadow hover:border-accent-green hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-footer-dark",
});

const loadMoreStyles = tv({
  base: "mx-auto block rounded-full border border-footer-dark px-5 py-2 font-mono text-sm text-footer-dark hover:bg-highlight-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-footer-dark disabled:opacity-60",
});

interface ArticleListProps {
  articles: Article[];
  onOpen: (documentId: string) => void;
  onLoadMore: () => void;
  hasMore: boolean;
  loadingMore: boolean;
}

const ArticleList = ({
  articles,
  onOpen,
  onLoadMore,
  hasMore,
  loadingMore,
}: ArticleListProps) => (
  <div className="flex-1 overflow-auto">
    <ul className={listStyles()} aria-label="Artículos del blog">
      {articles.map(({ documentId, title, publishedAt }) => (
        <li key={documentId}>
          <button
            type="button"
            data-testid="article-list-item"
            className={itemButtonStyles()}
            onClick={() => onOpen(documentId)}
          >
            <span className="block font-mono font-bold text-footer-dark">{title}</span>
            <time dateTime={publishedAt} className="block text-sm text-text-primary">
              {formatArticleDate(publishedAt)}
            </time>
          </button>
        </li>
      ))}
    </ul>
    {hasMore && (
      <div className="pb-6">
        <button
          type="button"
          className={loadMoreStyles()}
          onClick={onLoadMore}
          disabled={loadingMore}
        >
          {loadingMore ? "Cargando…" : "Cargar más"}
        </button>
      </div>
    )}
  </div>
);

export default ArticleList;
