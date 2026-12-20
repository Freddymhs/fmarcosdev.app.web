import { useEffect, useState, useCallback } from "react";
import { HelicalScrollCards } from "@fmarcosdev/helical-scroll-cards";
import { SEOHead } from "../../atoms";
import PageContentLayout from "../../templates/page-content-layout/Page-Content-Layout";
import ArticleDialog from "../../organisms/article-dialog/ArticleDialog";
import ArticleList from "../../organisms/blog/ArticleList";
import BlogViewToggle from "../../organisms/blog/BlogViewToggle";
import useMediaQuery from "../../../hooks/useMediaQuery";
import { useArticleParam } from "../../../hooks/useArticleParam";
import {
  BLOG_VIEW,
  REDUCED_MOTION_QUERY,
  type BlogView,
} from "../../../constants/ui";
import type { Article } from "../../../types/article";

interface BlogContentProps {
  articles: Article[];
  onLoadMore: () => void;
  hasMore: boolean;
  loadingMore: boolean;
  autoScroll: boolean;
  onOpenArticle: (documentId: string) => void;
}

const BLOG_TITLE = "Blog - Tech Articles & Insights";
const BLOG_UNAVAILABLE_MESSAGE =
  "Los artículos no están disponibles en este momento. Vuelve a intentarlo más tarde.";

const getInitialView = (): BlogView =>
  window.matchMedia(REDUCED_MOTION_QUERY).matches
    ? BLOG_VIEW.LIST
    : BLOG_VIEW.HELIX;

const API_BASE_URL = `${import.meta.env.VITE_API_GATEWAY_URL}/api/articles`;

const CARDS_PER_PAGE = 15;
const CARDS_START_OFFSET = 1;

const useArticles = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAppending, setIsAppending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchArticles = useCallback(
    async (targetPage: number, append: boolean) => {
      try {
        const updateLoadingState = append ? setIsAppending : setIsLoading;
        updateLoadingState(true);
        setError(null);

        // El gateway pagina con `page`/`pageSize`; ignora `pagination[page]` y devolvía siempre la página 1.
        const res = await fetch(
          `${API_BASE_URL}?page=${targetPage}&pageSize=${CARDS_PER_PAGE}`,
        );

        if (!res.ok) throw new Error(`API Error: ${res.status}`);

        const response = await res.json();
        const newArticles = response.data || [];

        const hasMorePages =
          response.meta?.pagination?.page <
          response.meta?.pagination?.pageCount;
        setHasMore(hasMorePages);

        setArticles((prev) =>
          append ? [...prev, ...newArticles] : newArticles,
        );
        setPage(targetPage);
      } catch (err) {
        console.error("Error fetching articles:", err);
        setError(
          err instanceof Error ? err.message : "Failed to fetch articles",
        );
      } finally {
        const updateLoadingState = append ? setIsAppending : setIsLoading;
        updateLoadingState(false);
      }
    },
    [],
  );

  useEffect(() => {
    fetchArticles(1, false);
  }, [fetchArticles]);

  const loadMore = useCallback(() => {
    const canLoadMore = !isAppending && hasMore;
    if (canLoadMore) {
      fetchArticles(page + 1, true);
    }
  }, [isAppending, hasMore, page, fetchArticles]);

  return { articles, isLoading, isAppending, error, hasMore, loadMore };
};

const Blog = () => {
  const { articles, isLoading, isAppending, error, hasMore, loadMore } =
    useArticles();

  const [view, setView] = useState<BlogView>(getInitialView);
  const { selectedArticle, openArticle, closeArticle } = useArticleParam(
    articles,
    !isLoading,
  );

  const hasNoArticlesWithError = error && articles.length === 0;
  const isListView = view === BLOG_VIEW.LIST;

  const renderContent = () => {
    if (isLoading) return null;

    if (hasNoArticlesWithError) {
      return (
        <div className="flex items-center justify-center h-full">
          <p role="alert" className="px-6 text-center">
            {BLOG_UNAVAILABLE_MESSAGE}
          </p>
        </div>
      );
    }
    return (
      <div className="flex flex-col flex-1 w-full h-full min-h-0">
        <BlogViewToggle view={view} onChange={setView} />
        {isListView ? (
          <ArticleList
            articles={articles}
            onOpen={openArticle}
            onLoadMore={loadMore}
            hasMore={hasMore}
            loadingMore={isAppending}
          />
        ) : (
          <BlogContent
            articles={articles}
            onLoadMore={loadMore}
            hasMore={hasMore}
            loadingMore={isAppending}
            autoScroll={!selectedArticle}
            onOpenArticle={openArticle}
          />
        )}
        <ArticleDialog article={selectedArticle} onClose={closeArticle} />
      </div>
    );
  };

  return (
    <>
      <SEOHead
        title={selectedArticle ? `${selectedArticle.title} - Blog` : BLOG_TITLE}
        description="Read my latest articles about web development, React, TypeScript, and modern programming techniques"
        type={selectedArticle ? "article" : "website"}
        keywords={[
          "blog",
          "articles",
          "web development",
          "react",
          "typescript",
          "programming",
        ]}
      />
      <PageContentLayout
        stretch={false}
        fullHeight={true}
        content={{
          content: renderContent(),
        }}
      />
    </>
  );
};

export default Blog;

const BlogContent = ({
  articles,
  onLoadMore,
  hasMore,
  loadingMore,
  autoScroll,
  onOpenArticle,
}: BlogContentProps) => {
  const { isDesktop } = useMediaQuery();

  // Configuración responsiva
  const responsiveConfig = {
    slotCount: CARDS_PER_PAGE,
    cardScale: isDesktop ? 0.8 : 0.59, // Reducir escala en móvil
    turns: isDesktop ? 2 : 3, // Más vueltas en móvil para compactar
    yOffset: isDesktop ? 1 : -0.6, // Ajuste vertical
    helixHeight: isDesktop ? 13 : 10, // Altura menor en móvil
    cameraFov: isDesktop ? 48 : 75, // FOV más amplio en móvil
    topMarginSlots: CARDS_START_OFFSET,
    cardConfig: {
      canvasWidth: isDesktop ? 240 : 200,
      canvasHeight: isDesktop ? 300 : 250,
      titleMaxLength: isDesktop ? 20 : 15,
    },
  };

  return (
    <div
      className="flex flex-col flex-1 w-full h-full relative"
      role="group"
      aria-label="Vista 3D de artículos"
    >
      <HelicalScrollCards<Article>
        // Key fuerza el re-mount al cambiar de breakpoint
        key={isDesktop ? "desktop" : "mobile"}
        items={articles}
        onLoadMore={onLoadMore}
        hasMore={hasMore}
        loadingMore={loadingMore}
        debug={false}
        clockwise={false}
        scrollSpeed={1.5}
        hiddenReposition={true}
        loadingText={"Cargando contenido..."}
        emptyText="No hay artículos"
        config={responsiveConfig}
        theme={{
          gradientStart: "#fcf6e5",
          gradientMid: "#f4d03f",
          gradientEnd: "#f4d03f",
          border: "#2f4732",
          headerBg: "#2f4732",
          headerText: "#f4d03f",
          titleText: "#4a3f2e",
          dateBg: "#f4d03f",
          dateText: "#cb8d0b",
          dateSubtext: "#2f4732",
          helixLine: 0x7c9c3f,
        }}
        className=""
        autoScroll={autoScroll}
        onCardClick={({ documentId }) => onOpenArticle(documentId)}
      />
    </div>
  );
};
