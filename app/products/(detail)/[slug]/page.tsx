import type { Metadata } from "next";
import { siteIndexing } from "@/config/site-metadata";
import { productHref } from "@/features/products/detail/location";
import { getProducts } from "@/features/products/service";
import { loadProduct } from "./product";
import { colorImages, defaultColor } from "@/features/products/selection";

// A product's metadata belongs to its URL, rather than the shared route shell.
export const instant = false;

export function generateStaticParams() {
  return getProducts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = loadProduct((await params).slug);
  const title = `${product.name} | فروشگاه کایا`;
  const image = colorImages(product, defaultColor(product))[0] ?? product.image;
  return {
    title,
    description: product.description,
    ...(siteIndexing.url ? { alternates: { canonical: productHref(product.slug) } } : {}),
    openGraph: {
      title,
      description: product.description,
      type: "website",
      siteName: "کایا",
      locale: "fa_IR",
      ...(siteIndexing.url ? { images: [{ url: image.src, alt: image.alt }] } : {}),
    },
  };
}

export default function ProductPage() {
  return null;
}
