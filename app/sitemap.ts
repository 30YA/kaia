import type { MetadataRoute } from "next";
import { siteIndexing } from "@/config/site-metadata";
import { collectionHref } from "@/features/collections/location";
import { getCollections } from "@/features/collections/service";
import { articleHref } from "@/features/journal/query";
import { getArticles } from "@/features/journal/service";
import { catalogHref } from "@/features/products/catalog/query";
import { productHref } from "@/features/products/detail/location";
import { getCategories, getProducts } from "@/features/products/service";

export default function sitemap(): MetadataRoute.Sitemap {
  const { url, index } = siteIndexing;
  if (!index || !url) return [];
  const paths = [
    "/", "/about", "/collections", "/journal", "/contact", "/support", "/faq", "/shipping", "/size-guide",
    catalogHref(),
    ...getCategories().map(({ id }) => catalogHref({ category: [id] })),
    ...getCollections().flatMap(({ id }) => [collectionHref(id), catalogHref({ collection: [id] })]),
    ...getProducts().map(({ slug }) => productHref(slug)),
    ...getArticles().map(({ slug }) => articleHref(slug)),
  ];
  return paths.map((path) => ({ url: new URL(path, url).href }));
}
