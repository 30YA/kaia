import { NextResponse, type NextRequest } from "next/server";
import { getCollectionBySlug } from "@/features/collections/service";
import { getArticleBySlug } from "@/features/journal/service";
import { getProductBySlug } from "@/features/products/service";

const details = {
  "/products": { lookup: getProductBySlug, missing: "product-not-found" },
  "/collections": { lookup: getCollectionBySlug, missing: "editorial-not-found" },
  "/journal": { lookup: getArticleBySlug, missing: "editorial-not-found" },
} as const;

export const config = { matcher: ["/products/:slug", "/collections/:slug", "/journal/:slug"] };

export function proxy(request: NextRequest) {
  const [, section, segment] = request.nextUrl.pathname.split("/");
  const base = `/${section}` as keyof typeof details;
  const detail = details[base];
  if (!detail || segment === detail.missing) return NextResponse.next();

  // Validate before the route can start streaming its loading shell.
  let slug: string | undefined;
  try {
    slug = decodeURIComponent(segment ?? "");
  } catch {
    // An invalid percent escape cannot identify a detail page.
  }
  if (slug && detail.lookup(slug)) return NextResponse.next();

  return NextResponse.rewrite(new URL(`${base}/${detail.missing}`, request.url), { status: 404 });
}
