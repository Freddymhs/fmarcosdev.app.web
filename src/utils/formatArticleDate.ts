const ARTICLE_DATE_LOCALE = "es-CL";
const ARTICLE_DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "long",
  day: "numeric",
};

export const formatArticleDate = (isoDate: string): string =>
  new Date(isoDate).toLocaleDateString(ARTICLE_DATE_LOCALE, ARTICLE_DATE_OPTIONS);
