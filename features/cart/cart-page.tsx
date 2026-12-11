"use client";

import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { BrandMark } from "@/components/ui/brand";
import { formatNumber, formatPrice } from "@/lib/format";
import { ProductCard } from "../products/product-card";
import { CartLineItem } from "./cart-item";
import { cartItemKey } from "./model";
import { resolveCart, summarizeCart } from "./pricing";
import type { CartCatalog } from "./service";
import { CartSkeleton } from "./cart-shell";
import { CheckoutButton, DiscountForm, FreeShipping, OrderSummary } from "./cart-summary";
import { cartGridClass, cartTextActionClass } from "./styles";
import { useCart, useCartHydrated } from "./store";

export function CartPage({ catalog }: { catalog: CartCatalog }) {
  const hydrated = useCartHydrated();
  const items = useCart((store) => store.items);
  const couponCode = useCart((store) => store.couponCode);

  if (!hydrated) return <CartSkeleton />;

  const lines = resolveCart(items, catalog.entries);
  const summary = summarizeCart(lines, couponCode);
  const inCart = new Set(items.map(({ productId }) => productId));
  const recommendationIds = [...new Set([...Array.from(inCart).flatMap((id) => catalog.related[id] ?? []), ...catalog.popular])]
    .filter((id) => !inCart.has(id)).slice(0, 4);
  const recommendations = recommendationIds.flatMap((id) => catalog.entries.find((product) => product.id === id) ?? []);

  return (
    <>
      {lines.length ? (
        <>
          <div className={cartGridClass}>
            <section aria-labelledby="cart-items-heading" className="min-w-0">
              <div className="mb-2 flex min-h-touch flex-wrap items-center justify-between gap-x-3">
                <h2 id="cart-items-heading" className="text-product">کالاهای سبد <span className="ms-1 font-normal text-muted-foreground">· {formatNumber(summary.itemCount)} عدد</span></h2>
                <Link href="/products" prefetch={false} className={cartTextActionClass}>ادامه خرید<ArrowLeft size={16} aria-hidden="true" /></Link>
              </div>
              <FreeShipping summary={summary} />
              <ul className="grid gap-3">
                {lines.map((line) => <CartLineItem key={cartItemKey(line.item)} {...line} />)}
              </ul>
            </section>
            <aside className="grid min-w-0 gap-3 lg:mt-[52px] lg:rounded-panel lg:border lg:border-border lg:bg-surface lg:p-[clamp(14px,1.8vw,23px)]" aria-label="جمع‌بندی خرید">
              <OrderSummary summary={summary} />
              <DiscountForm couponCode={couponCode} summary={summary} products={catalog.entries} />
              <CheckoutButton className="cart-mobile:hidden" summary={summary} />
            </aside>
          </div>
          <div data-cart-mobile-bar className="hidden cart-mobile:fixed cart-mobile:inset-x-0 cart-mobile:bottom-0 cart-mobile:z-[calc(var(--layer-header)-1)] cart-mobile:grid cart-mobile:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] cart-mobile:items-center cart-mobile:gap-x-3 cart-mobile:gap-y-2 cart-mobile:border-bs cart-mobile:border-border cart-mobile:bg-surface cart-mobile:pt-[9px] cart-mobile:pb-[calc(7px+env(safe-area-inset-bottom))] cart-mobile:ps-[max(var(--gutter),env(safe-area-inset-right))] cart-mobile:pe-[max(var(--gutter),env(safe-area-inset-left))]" aria-label="ادامه خرید و مبلغ فعلی">
            <div className="grid content-center gap-px"><span className="text-caption text-muted-foreground">مبلغ فعلی سفارش</span><strong className="text-accent">{formatPrice(summary.estimatedTotal)}</strong></div>
            <CheckoutButton summary={summary} mobile />
          </div>
        </>
      ) : (
        <section className="grid min-h-[clamp(290px,30vw,380px)] content-center justify-items-center gap-[9px] rounded-panel border border-border bg-[radial-gradient(ellipse_at_50%_0,var(--muted),var(--surface)_70%)] p-[clamp(18px,5vw,55px)] text-center" aria-labelledby="cart-empty-heading">
          <div className="mb-[7px] grid size-[84px] content-center justify-items-center gap-1 rounded-full border border-control text-accent" aria-hidden="true"><ShoppingBag size={36} strokeWidth={1.4} /><BrandMark className="w-6" /></div>
          <h2 id="cart-empty-heading" className="text-heading">سبد خریدت هنوز خالیه.</h2>
          <p className="text-label text-muted-foreground">طرح موردعلاقه‌ات رو پیدا کن و بخشی از داستان کایا باش.</p>
          <Link className="action action-primary mt-2" href="/products">مشاهده محصولات<ArrowLeft size={17} aria-hidden="true" /></Link>
        </section>
      )}
      <nav aria-label="راهنمای سبد خرید" className="mt-4 flex flex-wrap gap-x-4 text-label text-accent [&>a]:inline-flex [&>a]:min-h-touch [&>a]:items-center [&>a:hover]:underline">
        <Link href="/shipping" prefetch={false}>راهنمای ارسال</Link>
        <Link href="/faq#discount-code" prefetch={false}>راهنمای کد تخفیف</Link>
        <Link href="/support" prefetch={false}>مرکز پشتیبانی</Link>
      </nav>
      {recommendations.length > 0 && (
        <section data-cart-recommendations className="mt-section border-bs border-border pt-[clamp(24px,3vw,40px)]" aria-labelledby="cart-recommendations-heading">
          <h2 id="cart-recommendations-heading" className="text-heading">شاید این‌ها هم به سلیقه‌ات بخورن.</h2>
          <div className="mt-4 grid grid-cols-2 gap-[var(--grid-gap)] md:grid-cols-4">
            {recommendations.map((product) => <ProductCard key={product.id} product={product} layout="catalog" />)}
          </div>
        </section>
      )}
    </>
  );
}
