import { variantPrice } from "../products/pricing";
import type { Product } from "../products/types";

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export function changeQuantity(items: readonly CartItem[], item: CartItem, delta: number, stock: number) {
  if (!Number.isSafeInteger(delta) || !delta || !Number.isSafeInteger(stock) || stock < 1) return { items, added: false };
  const previous = items.find(({ variantId }) => variantId === item.variantId);
  const availableQuantity = cartQuantity(previous?.quantity ?? 0, stock);
  const desired = availableQuantity + delta;
  if (desired > stock && delta > 0) return { items, added: false };
  const quantity = Math.min(desired, stock);
  if (!previous) return { items: quantity > 0 ? [...items, { ...item, quantity }] : items, added: quantity > 0 };
  return {
    items: quantity > 0
      ? items.map((entry) => entry === previous ? { ...entry, quantity } : entry)
      : items.filter((entry) => entry !== previous),
    added: delta > 0 && quantity > 0,
  };
}

export function updateProductQuantity(items: readonly CartItem[], product: Pick<Product, "id" | "variants">, variantId: string, delta: number) {
  const variant = product.variants.find((entry) => entry.id === variantId);
  if (!variant) return { items, added: false };
  return changeQuantity(items, { productId: product.id, variantId, quantity: 0 }, delta, variant.stock);
}

export function cartQuantity(quantity: number, stock = 0) {
  return Number.isInteger(quantity) && quantity > 0 && stock > 0 ? Math.min(quantity, stock) : 0;
}

export function resolveCart(items: readonly CartItem[], products: readonly Product[]) {
  return items.flatMap((item) => {
    const product = products.find(({ id }) => id === item.productId);
    const variant = product?.variants.find(({ id }) => id === item.variantId);
    const quantity = cartQuantity(item.quantity, variant?.stock);
    return product && variant && quantity ? [{ ...item, quantity, product, variant }] : [];
  });
}

export function cartTotals(items: ReturnType<typeof resolveCart>) {
  return items.reduce(({ count, totalToman }, { quantity, product, variant }) => ({
    count: count + quantity,
    totalToman: totalToman + quantity * variantPrice(product, variant).priceToman,
  }), { count: 0, totalToman: 0 });
}
