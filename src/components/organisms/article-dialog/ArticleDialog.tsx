import { lazy, Suspense, useEffect, useId, useRef } from "react";
import type { MouseEvent } from "react";
import { X } from "lucide-react";
import { tv } from "tailwind-variants";
import type { Article } from "../../../types/article";
import { formatArticleDate } from "../../../utils/formatArticleDate";

// El lector (markdown + highlight.js) baja solo al abrir el primer artículo.
const ArticleReader = lazy(() => import("./ArticleReader"));

const dialogStyles = tv({
  base: "m-auto w-[min(92vw,48rem)] max-h-[88vh] flex-col overflow-hidden rounded-xl border border-separator bg-card-background p-0 text-text-primary shadow-xl open:flex backdrop:bg-black/60",
});

const headerStyles = tv({
  base: "flex items-start justify-between gap-4 bg-footer-dark p-4",
});

const titleStyles = tv({
  base: "font-mono text-lg font-bold text-highlight-yellow break-words",
});

const closeButtonStyles = tv({
  base: "flex size-11 shrink-0 items-center justify-center rounded-full text-highlight-yellow hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight-yellow",
});

const bodyStyles = tv({
  base: "overflow-y-auto overscroll-contain p-6",
});

interface ArticleDialogProps {
  article?: Article;
  onClose: () => void;
}

const ArticleDialog = ({ article, onClose }: ArticleDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (article && !dialog.open) dialog.showModal();
    if (!article && dialog.open) dialog.close();
  }, [article]);

  const handleClose = () => {
    if (article) onClose();
  };

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    const isBackdrop = event.target === event.currentTarget;
    if (isBackdrop) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className={dialogStyles()}
      aria-labelledby={titleId}
      onClose={handleClose}
      onClick={handleBackdropClick}
    >
      {article && (
        <>
          <header className={headerStyles()}>
            <h2 id={titleId} className={titleStyles()}>
              {article.title}
            </h2>
            <button
              type="button"
              className={closeButtonStyles()}
              aria-label="Cerrar artículo"
              onClick={onClose}
            >
              <X aria-hidden="true" />
            </button>
          </header>
          <div className={bodyStyles()}>
            <time dateTime={article.publishedAt} className="mb-4 block font-mono text-sm">
              {formatArticleDate(article.publishedAt)}
            </time>
            {article.content ? (
              <Suspense fallback={<p role="status">Cargando artículo…</p>}>
                <ArticleReader content={article.content} />
              </Suspense>
            ) : (
              <p>Este artículo no tiene contenido.</p>
            )}
          </div>
        </>
      )}
    </dialog>
  );
};

export default ArticleDialog;
