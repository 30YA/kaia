import type { Product } from "../products/types";
import { categories } from "../products/options";

export function normalizePersian(value: string) {
  return value.normalize("NFKC").replace(/[يى]/g, "ی").replace(/ك/g, "ک")
    .replace(/[\s\u200c\u200d\u0640\u064b-\u065f]/g, "").toLowerCase();
}

export function searchProducts(products: readonly Product[], query: string) {
  const tokens = query.trim().split(/\s+/).map(normalizePersian).filter(Boolean);
  return products.filter((product) => {
    const text = normalizePersian(`${product.name} ${categories[product.categoryId].name} ${product.slug}`);
    return tokens.every((token) => text.includes(token));
  });
}
