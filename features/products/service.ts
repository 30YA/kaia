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

export function getProductBySlug(slug: string) {
  return productData.find((product) => product.slug === slug);
}

export function getProductsByIds(ids: readonly string[]) {
  return [...new Set(ids)].flatMap((id) => {
    const product = productData.find((entry) => entry.id === id);
    return product ? [product] : [];
  });
}

export function getRelatedProducts(product: (typeof productData)[number], limit = 4) {
  const sharedCollections = (entry: typeof product) =>
    entry.collectionIds.filter((id) => product.collectionIds.includes(id)).length;
  return productData
    .filter((entry) => entry.id !== product.id && (sharedCollections(entry) || entry.categoryId === product.categoryId || entry.colors.some((color) => product.colors.includes(color))))
    .sort((a, b) => sharedCollections(b) - sharedCollections(a)
      || Number(b.categoryId === product.categoryId) - Number(a.categoryId === product.categoryId)
      || a.slug.localeCompare(b.slug))
    .slice(0, limit);
}
