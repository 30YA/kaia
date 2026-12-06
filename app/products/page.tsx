import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteIndexing } from "@/config/site-metadata";
import { ProductCatalog } from "@/features/products/catalog/catalog";
import { catalogBanner, getCanonicalCatalog } from "@/features/products/catalog/presentation";
import { catalogHref, parseCatalogQuery, type CatalogParams } from "@/features/products/catalog/query";
import { getProductCatalog } from "@/features/products/catalog/service";

// Render query-dependent results in the document so links also work without client JavaScript.
export const instant = false;

interface CatalogPageProps {
  searchParams: Promise<CatalogParams>;
}

export async function generateMetadata({ searchParams }: CatalogPageProps): Promise<Metadata> {
  const query = parseCatalogQuery(await searchParams);
  const banner = catalogBanner(query);
  const canonical = getCanonicalCatalog(query);
  const { url, index } = siteIndexing;
  return {
    title: banner.metadataTitle,
    description: banner.description,
    robots: { index: index && catalogHref(query) === canonical, follow: index },
    ...(url ? { alternates: { canonical } } : {}),
    openGraph: {
      title: banner.metadataTitle,
      description: banner.description,
      siteName: "کایا",
      type: "website",
      locale: "fa_IR",
      ...(url && banner.image ? { images: [{ url: banner.image.src, alt: banner.image.alt }] } : {}),
    },
  };
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const query = parseCatalogQuery(await searchParams);
  const result = getProductCatalog(query);
  if (query.page !== result.page) redirect(catalogHref({ ...query, page: result.page }));

  return <ProductCatalog query={query} result={result} />;
}
