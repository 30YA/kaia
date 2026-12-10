import { updateProductQuantity, type CartItem, type PricingProduct } from "../cart/model";
import { variantPrice } from "../products/pricing";
import type { OrderItem } from "./model";

export function planReorder<P extends PricingProduct>(items: readonly OrderItem[], products: readonly P[], cart: readonly CartItem[]) {
  let next = cart;
  const lines = items.map((item) => {
    const product = products.find(({ id }) => id === item.productId);
    const variant = product?.variants.find(({ id }) => id === item.variantId);
    if (!product || !variant) return { item, available: false };
    const updated = updateProductQuantity(next, product, variant.id, item.quantity);
    next = updated.items;
    return { item, available: updated.added, price: variantPrice(product, variant).priceToman };
  });
  return { lines, items: next };
}
