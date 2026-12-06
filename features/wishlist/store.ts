import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WishlistStore {
  ids: readonly string[];
  toggle: (id: string) => void;
}

export const useWishlist = create<WishlistStore>()(persist((set) => ({
  ids: [],
  toggle: (id) => set(({ ids }) => ({
    ids: ids.includes(id) ? ids.filter((entry) => entry !== id) : [...ids, id],
  })),
}), {
  name: "kaia-wishlist",
  partialize: ({ ids }) => ({ ids }),
}));
