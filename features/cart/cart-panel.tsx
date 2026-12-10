"use client";

import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { EmptyState } from "@/components/ui/primitives";
import { useShop } from "../products/panel-trigger";
import type { Product } from "../products/types";
import { CartLineItem } from "./cart-item";
import { OrderSummary } from "./cart-summary";
import { cartItemKey } from "./model";
import { resolveCart, summarizeCart } from "./pricing";
import { useCart, useCartHydrated } from "./store";

export function CartPanel({ products }: { products: readonly Product[] }) {
  const items = useCart((store) => store.items);
  const couponCode = useCart((store) => store.couponCode);
  const hydrated = useCartHydrated();
  const { close } = useShop();
  if (!hydrated) return <p role="status">در حال بارگذاری سبد خرید…</p>;

  const lines = resolveCart(items, products);
  const summary = summarizeCart(lines, couponCode);

  return (
    <div className="grid gap-4">
      {lines.length ? (
        <>
          <ul className="grid gap-2">
            {lines.map((line) => <CartLineItem key={cartItemKey(line.item)} compact {...line} />)}
          </ul>
          <OrderSummary summary={summary} compact />
        </>
      ) : <EmptyState icon={<ShoppingBag size={30} aria-hidden="true" />} title="سبد خریدت هنوز خالیه.">طرح موردعلاقه‌ات رو پیدا کن و بخشی از داستان کایا باش.</EmptyState>}
      <Link id="drawer-cart-link" href="/cart" onNavigate={close} className="action action-primary w-full">مشاهده سبد خرید<ArrowLeft size={17} aria-hidden="true" /></Link>
      <Link href="/products" onNavigate={close} className="action border-control hover:bg-hover w-full" prefetch={false}>ادامه خرید</Link>
    </div>
  );
}
