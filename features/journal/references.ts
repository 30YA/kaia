import { getCollectionsByIds } from "../collections/service";
import { getProductsByIds } from "../products/service";
import type { Article } from "./types";

export function getArticleReferences(article: Pick<Article, "relatedProductIds" | "relatedCollectionIds">) {
  return {
    products: getProductsByIds(article.relatedProductIds ?? []),
    collections: getCollectionsByIds(article.relatedCollectionIds ?? []),
  };
}
