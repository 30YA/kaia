import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WishlistStore {
  ids: readonly string[];
  add: (id: string) => void;
  toggle: (id: string) => void;
}

export const useWishlist = create<WishlistStore>()(persist((set) => ({
  ids: [],
  add: (id) => set((state) => state.ids.includes(id) ? state : { ids: [...state.ids, id] }),
  toggle: (id) => set(({ ids }) => ({
    ids: ids.includes(id) ? ids.filter((entry) => entry !== id) : [...ids, id],
  })),
}), {
  name: "kaia-wishlist",
  partialize: ({ ids }) => ({ ids }),
  merge(saved, current) {
    if (!saved || typeof saved !== "object" || !("ids" in saved) || !Array.isArray(saved.ids)) return current;
    const ids = saved.ids.filter((id): id is string => typeof id === "string" && id.trim().length > 0);
    return { ...current, ids: [...new Set(ids)] };
  },
}));
