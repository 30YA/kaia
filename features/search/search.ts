import type { Product } from "../products/types";
import { categories } from "../products/options";

import { normalizePersian } from "./text";

export { normalizePersian };

export function searchProducts(products: readonly Product[], query: string) {
  const tokens = query.trim().split(/\s+/).map(normalizePersian).filter(Boolean);
  return products.filter((product) => {
    const text = normalizePersian(`${product.name} ${categories[product.categoryId].name} ${product.slug}`);
    return tokens.every((token) => text.includes(token));
  });
}
