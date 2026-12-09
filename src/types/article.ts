import type { CardItem } from "@fmarcosdev/helical-scroll-cards";

export interface Article extends CardItem {
  documentId: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  content?: string;
}
