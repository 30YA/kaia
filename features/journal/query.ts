import { cleanSearchTerm } from "../search/text";
import { articleCategories, type ArticleCategory } from "./types";

export type JournalParams = Record<string, string | string[] | undefined>;
export interface JournalQuery {
  q: string;
  category?: ArticleCategory;
}

export const journalPath = "/journal";

export function articleHref(slug: string) {
  return `${journalPath}/${slug}`;
}

export function parseJournalQuery(params: JournalParams): JournalQuery {
  const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
  const category = first(params.category)?.trim().toLowerCase();
  return {
    q: cleanSearchTerm(first(params.q) ?? ""),
    category: category && Object.hasOwn(articleCategories, category) ? category as ArticleCategory : undefined,
  };
}

export function journalHref({ q, category }: Partial<JournalQuery> = {}, anchor = false) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (q) params.set("q", q);
  const search = params.toString();
  return `${journalPath}${search ? `?${search}` : ""}${anchor ? "#journal-results" : ""}`;
}
