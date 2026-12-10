import { notFound } from "next/navigation";
import { cache } from "react";
import { getArticleBySlug } from "@/features/journal/service";

export const loadArticle = cache((slug: string) => {
  const article = getArticleBySlug(slug);
  if (!article) notFound();
  return article;
});
