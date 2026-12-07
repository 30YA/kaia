import type { ColorId, Product, ProductSize, ProductVariant } from "./types";

export function findVariant(product: Pick<Product, "variants">, color?: ColorId, size?: ProductSize) {
  return product.variants.find((variant) => variant.color === color && variant.size === size);
}

export function defaultColor(product: Pick<Product, "variants" | "colors">) {
  return product.colors.find((color) => product.variants.some((variant) => variant.color === color && variant.stock > 0))
    ?? product.colors[0];
}

export function sizeForColor(product: Pick<Product, "variants">, color: ColorId, size?: ProductSize) {
  return (findVariant(product, color, size)?.stock ?? 0) > 0 ? size : undefined;
}

export function remainingStock(variant: ProductVariant | undefined, inCart: number) {
  return Math.max(0, (variant?.stock ?? 0) - inCart);
}

export function purchaseQuantity(requested: number, remaining: number) {
  return Math.min(Number.isSafeInteger(requested) && requested > 0 ? requested : 1, Math.max(1, remaining));
}

export function colorImages(product: Pick<Product, "image" | "colors" | "gallery">, color?: ColorId) {
  return product.gallery?.[color ?? product.colors[0]]
    ?? (color === product.colors[0] || color === undefined ? [product.image] : []);
}
