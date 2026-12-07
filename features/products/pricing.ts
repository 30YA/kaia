import type { ProductPriceData, ProductVariant } from "./types";

export function isOnSale(product: ProductPriceData) {
  return product.compareAtPriceToman !== undefined && product.compareAtPriceToman > product.priceToman;
}


export function variantPrice(product: ProductPriceData, variant?: ProductVariant): ProductPriceData {
  return variant?.price ?? { priceToman: product.priceToman, compareAtPriceToman: product.compareAtPriceToman };
}

export function discountPercent(price: ProductPriceData) {
  const previous = price.compareAtPriceToman;
  return previous && previous > price.priceToman ? Math.round((1 - price.priceToman / previous) * 100) : 0;
}
