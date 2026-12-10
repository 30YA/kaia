import { getProducts, getRelatedProducts } from "../products/service";
import type { CartProduct } from "./model";

export function getCartCatalog() {
  const products = getProducts();
  const available = products.filter(({ variants }) => variants.some(({ stock }) => stock > 0));
  const entries = products.map(({ id, slug, name, categoryId, image, gallery, colors, sizes, variants, priceToman, compareAtPriceToman, isBestSeller, isNew }) => ({
    id, slug, name, categoryId, image, gallery, colors, sizes, variants, priceToman, compareAtPriceToman, isBestSeller, isNew,
  } satisfies CartProduct & { isBestSeller: boolean; isNew: boolean }));
  return {
    entries,
    related: Object.fromEntries(available.map((product) => [
      product.id,
      getRelatedProducts(product, products.length).filter((entry) => available.includes(entry)).map(({ id }) => id),
    ])),
    popular: [...available].sort((a, b) => b.salesCount - a.salesCount).map(({ id }) => id),
  };
}

export type CartCatalog = ReturnType<typeof getCartCatalog>;
