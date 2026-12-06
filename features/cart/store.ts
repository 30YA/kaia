import { create } from "zustand";
import { persist } from "zustand/middleware";
import { changeQuantity, type CartItem } from "./model";

interface CartStore {
  items: readonly CartItem[];
  update: (item: CartItem, delta: number, stock: number) => boolean;
  remove: (variantId: string) => void;
}

export const useCart = create<CartStore>()(persist((set, get) => ({
  items: [],
  update: (item, delta, stock) => {
    const result = changeQuantity(get().items, item, delta, stock);
    set({ items: result.items });
    return result.added;
  },
  remove: (variantId) => set(({ items }) => ({ items: items.filter((item) => item.variantId !== variantId) })),
}), {
  name: "kaia-cart",
  partialize: ({ items }) => ({ items }),
}));
