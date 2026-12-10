import { normalizePersian } from "../search/text";
import type { Article } from "./types";

export function articleSections(article: Pick<Article, "sections">) {
  const used = new Set<string>();
  const reserved = new Set(article.sections.flatMap(({ id }) => id ? [id] : []));
  return article.sections.flatMap((section) => {
    const title = section.title.trim();
    if (!title) return [];

    const fallback = normalizePersian(title.replace(/\s+/gu, "-")).replace(/[^\p{L}\p{N}-]/gu, "").replace(/^-+|-+$/gu, "");
    const base = `section-${section.id || fallback || "heading"}`;
    let anchor = base;
    let suffix = 2;
    while (used.has(anchor) || (reserved.has(anchor.slice(8)) && anchor.slice(8) !== section.id)) {
      anchor = `${base}-${suffix++}`;
    }
    used.add(anchor);
    return [{ ...section, title, anchor }];
  });
}

export function readingTime(article: Pick<Article, "intro" | "sections">) {
  const text = [article.intro, ...article.sections.flatMap(({ title, paragraphs, quote, figure }) => [title, ...paragraphs, quote, figure?.caption])].join(" ");
  const words = text.match(/[\p{L}\p{N}]+(?:\u200c[\p{L}\p{N}]+)*/gu)?.length ?? 0;
  return Math.max(1, Math.ceil(words / 180));
}
