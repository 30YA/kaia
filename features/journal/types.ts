import type { ProductImage } from "../products/types";

export const articleCategories = {
  style: "استایل",
  design: "هنر و طراحی",
  outdoors: "طبیعت و سبک زندگی",
  collections: "داستان مجموعه‌ها",
  care: "راهنمای پوشاک",
} as const;

export type ArticleCategory = keyof typeof articleCategories;

export interface ArticleSection {
  id?: string;
  title: string;
  paragraphs: readonly string[];
  figure?: { image: ProductImage; caption?: string };
  quote?: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  cover: ProductImage;
  coverFocus?: string;
  category: ArticleCategory;
  tags: readonly string[];
  author: string;
  publishedAt: string;
  status: "draft" | "published" | "archived";
  featured?: boolean;
  intro: string;
  sections: readonly ArticleSection[];
  relatedProductIds?: readonly string[];
  relatedCollectionIds?: readonly string[];
}
