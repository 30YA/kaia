import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist, type PersistStorage } from "zustand/middleware";
import { evaluateCoupon, normalizeCoupon } from "../promotions/coupons";
import { cartItemKey, replaceVariant, sanitizeCart, settleOrderCart, setProductQuantity, updateProductQuantity, type CartItem, type CartProduct, type PricingProduct } from "./model";
import { resolveCart, summarizeCart } from "./pricing";

interface CartData {
  items: readonly CartItem[];
  couponCode: string | null;
  settledOrderIds: readonly string[];
}

type CouponStatus = ReturnType<typeof evaluateCoupon>["status"];

interface CartStore extends CartData {
  addItem: (product: CartProduct, variantId: string, quantity: number) => boolean;
  updateQuantity: (key: string, product: CartProduct, quantity: number) => boolean;
  updateVariant: (key: string, product: CartProduct, variantId: string) => boolean;
  removeItem: (key: string) => void;
  clearCart: () => void;
  applyDiscount: (code: string, products: readonly PricingProduct[]) => CouponStatus;
  removeDiscount: () => void;
}

export const cartStorageKey = "kaia-cart";
const cartStorageVersion = 2;

const storage: PersistStorage<CartData> = {
  getItem(name) {
    try {
      return JSON.parse(localStorage.getItem(name) ?? "null");
    } catch {
      return null;
    }
  },
  setItem(name, value) {
    try {
      localStorage.setItem(name, JSON.stringify(value));
    } catch {
      // The cart remains usable in memory if browser storage is blocked or full.
    }
  },
  removeItem(name) {
    try {
      localStorage.removeItem(name);
    } catch {
      // Browser storage may be blocked.
    }
  },
};

export const useCart = create<CartStore>()(persist((set, get) => ({
  items: [],
  couponCode: null,
  settledOrderIds: [],
  addItem: (product, variantId, quantity) => {
    const { items, added } = updateProductQuantity(get().items, product, variantId, quantity);
    if (added) set({ items });
    return added;
  },
  updateQuantity: (key, product, quantity) => {
    const before = get().items;
    const items = setProductQuantity(before, key, product, quantity);
    if (items === before) return false;
    set({ items });
    return true;
  },
  updateVariant: (key, product, variantId) => {
    const before = get().items;
    const items = replaceVariant(before, key, product, variantId);
    if (items === before) return false;
    set({ items });
    return true;
  },
  removeItem: (key) => set(({ items, couponCode }) => {
    const remaining = items.filter((item) => cartItemKey(item) !== key);
    return { items: remaining, couponCode: remaining.length ? couponCode : null };
  }),
  clearCart: () => set({ items: [], couponCode: null }),
  applyDiscount: (input, products) => {
    const code = normalizeCoupon(input);
    const { coupon } = summarizeCart(resolveCart(get().items, products), code);
    if (coupon.status === "active") set({ couponCode: code });
    return coupon.status;
  },
  removeDiscount: () => set({ couponCode: null }),
}), {
  name: cartStorageKey,
  version: cartStorageVersion,
  storage,
  partialize: ({ items, couponCode, settledOrderIds }) => ({ items, couponCode, settledOrderIds }),
  migrate: sanitizeCart,
  merge: (saved, current) => ({ ...current, ...sanitizeCart(saved) }),
}));

function subscribeToHydration(notify: () => void) {
  const start = useCart.persist.onHydrate(notify);
  const finish = useCart.persist.onFinishHydration(notify);
  return () => { start(); finish(); };
}

export function useCartHydrated() {
  return useSyncExternalStore(subscribeToHydration, useCart.persist.hasHydrated, () => false);
}

export function readCheckoutCart() {
  const raw = localStorage.getItem(cartStorageKey);
  if (raw === null) return sanitizeCart(null);
  const { state, version } = JSON.parse(raw);
  if (!state || !Array.isArray(state.items) || (version !== undefined && ![0, 1, cartStorageVersion].includes(version))) {
    throw new Error("Invalid cart storage");
  }
  return sanitizeCart(state);
}

export function synchronizePurchasedCart(order: { id: string; items: readonly CartItem[] }) {
  const current = readCheckoutCart();
  const next = settleOrderCart(current, order);
  // Persist the line updates and receipt marker together before updating live state.
  if (next !== current) localStorage.setItem(cartStorageKey, JSON.stringify({ state: next, version: cartStorageVersion }));
  return useCart.persist.rehydrate();
}
