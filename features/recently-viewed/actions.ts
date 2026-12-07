"use server";

import { getProductsByIds } from "../products/service";
import type { ProductCardData } from "../products/product-card";
import { recentProductIds } from "./model";

export async function getRecentlyViewedProducts(ids: unknown): Promise<ProductCardData[]> {
  return getProductsByIds(recentProductIds(ids)).map((product) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
    description: product.description,
    image: product.image,
    colors: product.colors,
    priceToman: product.priceToman,
    compareAtPriceToman: product.compareAtPriceToman,
    isNew: product.isNew,
    isBestSeller: product.isBestSeller,
    variants: product.variants.map(({ stock }) => ({ stock })),
  }));
}
