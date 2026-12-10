import { variantPrice } from "../products/pricing";
import { normalizeCoupon } from "../promotions/coupons";
import type { Product, ProductPriceData, ProductVariant } from "../products/types";

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
  observedPrice?: ProductPriceData;
}

export type CartProduct = Pick<Product, "id" | "slug" | "name" | "categoryId" | "image" | "gallery" | "colors" | "sizes" | "variants" | "priceToman" | "compareAtPriceToman">;
export type PricingProduct = Pick<CartProduct, "id" | "categoryId" | "variants" | "priceToman" | "compareAtPriceToman">;

export const isQuantity = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value) && value > 0;
export const isMoney = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value) && value >= 0;

export function cartItemKey({ productId, variantId }: Pick<CartItem, "productId" | "variantId">) {
  return JSON.stringify([productId, variantId]);
}

export function totalQuantity(items: readonly CartItem[]) {
  return items.reduce((total, item) => Math.min(Number.MAX_SAFE_INTEGER, total + (isQuantity(item.quantity) ? item.quantity : 0)), 0);
}

export function updateProductQuantity(items: readonly CartItem[], product: PricingProduct, variantId: string, quantity: number) {
  const variant = product.variants.find(({ id }) => id === variantId);
  const match = (item: CartItem) => item.productId === product.id && item.variantId === variantId;
  const previous = items.find(match);
  const total = (previous?.quantity ?? 0) + quantity;
  if (!variant || !isQuantity(quantity) || !canStock(variant, total)) return { items, added: false };

  const item: CartItem = { productId: product.id, variantId, quantity: total, observedPrice: previous?.observedPrice ?? variantPrice(product, variant) };
  return { items: previous ? items.map((entry) => entry === previous ? item : entry) : [...items, item], added: true };
}

export function setProductQuantity(items: readonly CartItem[], key: string, product: PricingProduct, quantity: number) {
  const item = items.find((entry) => cartItemKey(entry) === key);
  const variant = product.variants.find(({ id }) => id === item?.variantId);
  if (!item || item.productId !== product.id || !variant || !canStock(variant, quantity)) return items;
  return items.map((entry) => entry === item ? { ...entry, quantity } : entry);
}

function canStock(variant: ProductVariant, quantity: number) {
  return isQuantity(quantity) && isQuantity(variant.stock) && quantity <= variant.stock;
}

export function replaceVariant(items: readonly CartItem[], key: string, product: PricingProduct, targetId: string) {
  const source = items.find((entry) => cartItemKey(entry) === key);
  const target = product.variants.find(({ id }) => id === targetId);
  if (!source || source.productId !== product.id || !target || source.variantId === targetId) return items;
  const existing = items.find(({ productId, variantId }) => productId === product.id && variantId === targetId);
  const quantity = source.quantity + (existing?.quantity ?? 0);
  if (!canStock(target, quantity)) return items;
  const replacement = { productId: product.id, variantId: targetId, quantity, observedPrice: variantPrice(product, target) };
  return existing
    ? items.filter((entry) => entry !== source).map((entry) => entry === existing ? replacement : entry)
    : items.map((entry) => entry === source ? replacement : entry);
}

function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" ? value as Record<string, unknown> : {};
}

export function sanitizeCart(value: unknown) {
  const { items, couponCode, settledOrderIds } = record(value);
  const unique = new Map<string, CartItem>();
  if (Array.isArray(items)) {
    for (const raw of items) {
      const { productId, variantId, quantity, observedPrice } = record(raw);
      if (typeof productId !== "string" || !productId.trim() || typeof variantId !== "string" || !variantId.trim() || !isQuantity(quantity)) continue;
      const item: CartItem = { productId, variantId, quantity };
      const key = cartItemKey(item);
      const previous = unique.get(key);
      const sum = quantity + (previous?.quantity ?? 0);
      if (!isQuantity(sum)) continue;
      const price = record(observedPrice);
      if (isMoney(price.priceToman)) {
        item.observedPrice = { priceToman: price.priceToman };
        if (isMoney(price.compareAtPriceToman)) item.observedPrice.compareAtPriceToman = price.compareAtPriceToman;
      }
      unique.set(key, previous ? { ...previous, quantity: sum } : item);
    }
  }
  return {
    items: [...unique.values()],
    settledOrderIds: Array.isArray(settledOrderIds) ? [...new Set(settledOrderIds.filter((id): id is string => typeof id === "string"))] : [],
    couponCode: unique.size && typeof couponCode === "string" && couponCode.length <= 64 ? normalizeCoupon(couponCode) || null : null,
  };
}

export function settleOrderCart(cart: ReturnType<typeof sanitizeCart>, order: { id: string; items: readonly CartItem[] }) {
  if (cart.settledOrderIds.includes(order.id)) return cart;
  const quantities = new Map<string, number>();
  for (const item of order.items) {
    const key = cartItemKey(item);
    quantities.set(key, (quantities.get(key) ?? 0) + item.quantity);
  }
  const items = cart.items.flatMap((item) => {
    const purchased = quantities.get(cartItemKey(item));
    if (purchased === undefined) return [item];
    const quantity = item.quantity - purchased;
    return quantity > 0 ? [{ ...item, quantity }] : [];
  });
  return { items, couponCode: items.length ? cart.couponCode : null, settledOrderIds: [...cart.settledOrderIds, order.id] };
}
