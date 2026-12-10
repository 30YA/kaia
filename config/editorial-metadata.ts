import type { Metadata } from "next";
import type { ProductImage } from "../features/products/types";
import { siteIndexing } from "./site-metadata";

interface EditorialMetadata {
  title: string;
  description: string;
  path: string;
  image?: ProductImage;
  filtered?: boolean;
  article?: boolean;
}

export function editorialMetadata({ title, description, path, image, filtered, article }: EditorialMetadata): Metadata {
  return {
    title,
    description,
    robots: { index: siteIndexing.index && !filtered, follow: siteIndexing.index },
    ...(siteIndexing.url ? { alternates: { canonical: path } } : {}),
    openGraph: {
      title,
      description,
      siteName: "کایا",
      locale: "fa_IR",
      type: article ? "article" : "website",
      ...(siteIndexing.url && image ? { images: [{ url: image.src, alt: image.alt }] } : {}),
    },
  };
}
