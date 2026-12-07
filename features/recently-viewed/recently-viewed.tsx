"use client";

import { useEffect, useState } from "react";
import { ProductCard, type ProductCardData } from "../products/product-card";
import { detailCards } from "../products/detail/product-detail-layout";
import { getRecentlyViewedProducts } from "./actions";
import { recentProductIds, recentStorageKey, recordProductView } from "./model";

export function RecentlyViewed({ currentId }: { currentId: string }) {
  const [products, setProducts] = useState<ProductCardData[]>([]);

  useEffect(() => {
    let ids;
    try {
      ids = JSON.parse(localStorage.getItem(recentStorageKey) ?? "[]") as unknown;
    } catch { ids = []; }
    const previous = recentProductIds(ids, currentId);
    try {
      localStorage.setItem(recentStorageKey, JSON.stringify(recordProductView(ids, currentId)));
    } catch { /* The storefront remains usable when persistence is unavailable. */ }
    if (!previous.length) return;
    let active = true;
    void getRecentlyViewedProducts(previous).then((cards) => {
      if (active) setProducts(cards);
    }).catch(() => { /* An unavailable history never blocks the product page. */ });
    return () => { active = false; };
  }, [currentId]);

  if (!products.length) return null;
  return (
    <section className="mt-9 lg:mt-12" aria-labelledby="recent-heading">
      <h2 id="recent-heading" className="mb-4">محصولاتی که اخیراً دیده‌ای</h2>
      <div className={detailCards}>
        {products.map((product) => <ProductCard key={product.id} product={product} layout="catalog" />)}
      </div>
    </section>
  );
}
