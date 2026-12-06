import type { Product } from "./types";

export function isOnSale(product: Pick<Product, "priceToman" | "compareAtPriceToman">) {
  return product.compareAtPriceToman !== undefined && product.compareAtPriceToman > product.priceToman;
}
