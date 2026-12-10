import type { Collection, ProductImage } from "../products/types";

export interface EditorialCollection extends Collection {
  tagline: string;
  concept: string;
  story: {
    title: string;
    paragraphs: readonly string[];
    image: ProductImage;
    quote?: string;
  };
  hero: ProductImage;
  heroFocus?: string;
  lookbook?: readonly {
    image: ProductImage;
    caption: string;
    productId?: string;
  }[];
  featured?: boolean;
}
