"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { AccountEmpty, AccountTitle } from "../account/ui";
import { ProductCard, type ProductCardData } from "../products/product-card";
import { useWishlist } from "./store";

export function AccountWishlist({ products }: { products: readonly ProductCardData[] }) {
  const ids = useWishlist((state) => state.ids);
  const saved = products.filter(({ id }) => ids.includes(id));
  return <>
    <AccountTitle title="علاقه‌مندی‌های من">{formatNumber(saved.length)} محصول · فهرست همین مرورگر</AccountTitle>
    {saved.length ? <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-4 sm:gap-4">
      {saved.map((product) => <li key={product.id} className="min-w-0"><ProductCard product={product} layout="catalog" /></li>)}
    </ul> : <AccountEmpty icon={<Heart size={30} />} title="هنوز محصولی به علاقه‌مندی‌هات اضافه نکردی."
      action={<Link href="/products" className="action action-primary">کشف محصولات</Link>}>طرح‌هایی که دوست داری ذخیره کن تا راحت‌تر دوباره پیداشون کنی.</AccountEmpty>}
  </>;
}
