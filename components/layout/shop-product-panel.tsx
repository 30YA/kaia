"use client";

import { CartPanel } from "@/features/cart/cart-panel";
import { WishlistPanel } from "@/features/wishlist/wishlist-panel";
import { SearchPanel } from "@/features/search/search-panel";
import { QuickView } from "@/features/products/quick-view";
import { getProducts } from "@/features/products/service";
import type { ShopView } from "@/features/products/panel-trigger";

export function ShopProductPanel({ view }: { view: Exclude<ShopView, { kind: "menu" } | { kind: "help" }> }) {
  const products = getProducts();
  switch (view.kind) {
    case "cart": return <CartPanel products={products} />;
    case "wishlist": return <WishlistPanel products={products} />;
    case "search": return <SearchPanel products={products} />;
    case "product": {
      const product = products.find(({ id }) => id === view.id);
      return product ? <QuickView product={product} /> : <p>این محصول در دسترس نیست.</p>;
    }
  }
}
