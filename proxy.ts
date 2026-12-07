import { NextResponse, type NextRequest } from "next/server";
import { getProductBySlug } from "@/features/products/service";

const missingProductPath = "/products/product-not-found";

export const config = { matcher: "/products/:slug" };

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === missingProductPath) return NextResponse.next();

  // Validate before the product route can start streaming its loading shell.
  let slug: string | undefined;
  try {
    slug = decodeURIComponent(pathname.split("/")[2] ?? "");
  } catch {
    // An invalid percent escape is not a product slug.
  }
  if (slug && getProductBySlug(slug)) return NextResponse.next();

  return NextResponse.rewrite(new URL(missingProductPath, request.url), { status: 404 });
}
