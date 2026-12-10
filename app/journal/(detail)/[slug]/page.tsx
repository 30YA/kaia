import { getArticles } from "@/features/journal/service";
import { editorialMetadata } from "@/config/editorial-metadata";
import { articleHref } from "@/features/journal/query";

import { loadArticle } from "./content";

export function generateStaticParams() {
  return getArticles().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/journal/[slug]">) {
  const article = loadArticle((await params).slug);
  return editorialMetadata({
    title: `${article.title} | مجله کایا`,
    description: article.excerpt,
    image: article.cover,
    path: articleHref(article.slug),
    article: true,
  });
}

export default function ArticlePage() {
  return null;
}
