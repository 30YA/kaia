import { create } from "zustand";
import { persist } from "zustand/middleware";
import { updateProductQuantity, type CartItem } from "./model";

import type { Product } from "../products/types";

interface CartStore {
  items: readonly CartItem[];
  update: (product: Pick<Product, "id" | "variants">, variantId: string, delta: number) => boolean;
  remove: (variantId: string) => void;
}

export const useCart = create<CartStore>()(persist((set, get) => ({
  items: [],
  update: (product, variantId, delta) => {
    const result = updateProductQuantity(get().items, product, variantId, delta);
    set({ items: result.items });
    return result.added;
  },
  remove: (variantId) => set(({ items }) => ({ items: items.filter((item) => item.variantId !== variantId) })),
}), {
  name: "kaia-cart",
  partialize: ({ items }) => ({ items }),
}));
