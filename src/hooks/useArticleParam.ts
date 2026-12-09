import { useCallback, useEffect } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { ARTICLE_PARAM } from "../constants";
import type { Article } from "../types/article";

interface BlogLocationState {
  openedFromBlog?: boolean;
}

export const useArticleParam = (articles: Article[], isReady: boolean) => {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { state } = useLocation();

  const documentId = params.get(ARTICLE_PARAM);
  const selectedArticle = documentId
    ? articles.find((article) => article.documentId === documentId)
    : undefined;

  const withoutArticleParam = useCallback(() => {
    const next = new URLSearchParams(params);
    next.delete(ARTICLE_PARAM);
    return next;
  }, [params]);

  const openArticle = useCallback(
    (id: string) => {
      const next = new URLSearchParams(params);
      next.set(ARTICLE_PARAM, id);
      const nextState: BlogLocationState = { openedFromBlog: true };
      setParams(next, { state: nextState });
    },
    [params, setParams],
  );

  const closeArticle = useCallback(() => {
    const wasOpenedFromBlog = (state as BlogLocationState | null)?.openedFromBlog;
    if (wasOpenedFromBlog) {
      navigate(-1);
      return;
    }
    setParams(withoutArticleParam(), { replace: true });
  }, [state, navigate, setParams, withoutArticleParam]);

  const hasUnknownArticleInUrl = isReady && Boolean(documentId) && !selectedArticle;
  useEffect(() => {
    if (hasUnknownArticleInUrl) {
      setParams(withoutArticleParam(), { replace: true });
    }
  }, [hasUnknownArticleInUrl, setParams, withoutArticleParam]);

  return { selectedArticle, openArticle, closeArticle };
};
