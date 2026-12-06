import { productData } from "./data";
import { categories } from "./options";

export function getProducts() {
  return productData;
}

export function getCategories() {
  return Object.values(categories);
}

export function getShopInventory() {
  return productData.map(({ id, variants }) => ({
    id,
    variants: Object.fromEntries(variants.map((variant) => [variant.id, variant.stock])),
  }));
}

export type ShopInventory = ReturnType<typeof getShopInventory>;
