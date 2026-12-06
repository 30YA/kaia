import type { Product } from "../products/types";

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export function changeQuantity(items: readonly CartItem[], item: CartItem, delta: number, stock: number) {
  const previous = items.find(({ variantId }) => variantId === item.variantId);
  const availableQuantity = Math.min(previous?.quantity ?? 0, stock);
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
  return items.reduce(({ count, totalToman }, { quantity, product }) => ({
    count: count + quantity,
    totalToman: totalToman + quantity * product.priceToman,
  }), { count: 0, totalToman: 0 });
}
