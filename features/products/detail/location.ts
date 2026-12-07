import { catalogPath } from "../catalog/query";

export function productHref(slug: string) {
  return `${catalogPath}/${encodeURIComponent(slug)}`;
}
