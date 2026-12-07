"use client";

import { Heart } from "lucide-react";
import { EmptyState } from "@/components/ui/primitives";
import { ProductResult } from "../products/product-result";
import type { Product } from "../products/types";
import { useWishlist } from "./store";
import { WishlistButton } from "./wishlist-button";

export function WishlistPanel({ products }: { products: readonly Product[] }) {
  const ids = useWishlist((store) => store.ids);
  const saved = products.filter(({ id }) => ids.includes(id));

  if (!saved.length) return <EmptyState icon={<Heart size={30} />} title="هنوز علاقه‌مندی نداری">با انتخاب قلب کنار محصول، آن را اینجا ذخیره کن.</EmptyState>;

  return <ul className="grid gap-2 [&>li]:min-w-0">{saved.map((product) => <li className="flex items-center rounded-panel border border-border bg-muted pe-1" key={product.id}>
    <ProductResult product={product} />
    <WishlistButton id={product.id} name={product.name} />
  </li>)}</ul>;
}
