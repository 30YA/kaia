import type { PricingProduct } from "../cart/model";
import { getProducts } from "../products/service";
import type { Product } from "../products/types";

export type CheckoutProduct = PricingProduct & Pick<Product, "name" | "image"> & {
  variantImages: Readonly<Partial<Record<Product["colors"][number], Product["image"]>>>;
};

export function getCheckoutProducts(): CheckoutProduct[] {
  return getProducts().map(({ id, name, categoryId, image, gallery, priceToman, compareAtPriceToman, variants }) => ({
    id, name, categoryId, image, priceToman, compareAtPriceToman, variants,
    variantImages: Object.fromEntries(Object.entries(gallery ?? {}).flatMap(([color, images]) =>
      images[0] ? [[color, images[0]]] : [])),
  }));
}
