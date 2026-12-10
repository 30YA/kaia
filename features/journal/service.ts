import { normalizePersian } from "../search/text";
import { articleData } from "./data";
import type { JournalQuery } from "./query";
import { articleCategories, type Article, type ArticleCategory } from "./types";

export function publishedArticles(articles: readonly Article[]) {
  return articles.filter(({ status }) => status === "published")
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug));
}

const publicArticles = publishedArticles(articleData);

export function getArticles({ q, category }: JournalQuery = { q: "" }) {
  const tokens = q.split(/\s+/u).map(normalizePersian).filter(Boolean);
  return publicArticles.filter((article) => {
    if (category && article.category !== category) return false;
    const searchText = normalizePersian([article.title, article.excerpt, articleCategories[article.category], ...article.tags].join(" "));
    return tokens.every((token) => searchText.includes(token));
  });
}

export function getArticleBySlug(slug: string) {
  return publicArticles.find((article) => article.slug === slug);
}

export function getFeaturedArticle() {
  return publicArticles.find(({ featured }) => featured) ?? publicArticles[0];
}

export function getArticleCategories() {
  return (Object.keys(articleCategories) as ArticleCategory[])
    .filter((category) => publicArticles.some((article) => article.category === category))
    .map((id) => ({ id, label: articleCategories[id] }));
}

export function getRelatedArticles(article: Article) {
  const score = (candidate: Article) =>
    Number(candidate.category === article.category) * 3 +
    candidate.tags.filter((tag) => article.tags.includes(tag)).length +
    (candidate.relatedCollectionIds?.filter((id) => article.relatedCollectionIds?.includes(id)).length ?? 0) * 2;

  // Newest-first order supplies a stable tie break and fills any remaining slots.
  return publicArticles.filter(({ id }) => id !== article.id)
    .sort((a, b) => score(b) - score(a))
    .slice(0, 3);
}
