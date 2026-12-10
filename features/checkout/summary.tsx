"use client";

import Link from "next/link";
import { ChevronDown, ShoppingBag } from "lucide-react";
import { memo, useId, useState } from "react";
import { formatNumber, formatPrice } from "@/lib/format";
import { DiscountForm, OrderSummary } from "../cart/cart-summary";
import { cartTextActionClass } from "../cart/styles";
import { checkoutProductListClass } from "./styles";
import { cartItemKey } from "../cart/model";
import { ItemPreview } from "../orders/item-preview";
import type { CheckoutProduct } from "./catalog";
import type { checkoutQuote } from "./model";

export const CheckoutSummary = memo(function CheckoutSummary({ quote, couponCode, products }: {
  quote: ReturnType<typeof checkoutQuote<CheckoutProduct>>;
  couponCode: string | null;
  products: readonly CheckoutProduct[];
}) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const { summary, lines } = quote;
  return (
    <aside data-checkout-summary className="row-start-1 min-w-0 overflow-hidden rounded-panel border border-border bg-surface lg:col-start-2" aria-label="خلاصه سبد و مبلغ سفارش">
      <button type="button" className="grid min-h-14 w-full grid-cols-[auto_minmax(0,1fr)_minmax(0,auto)_auto] items-center gap-1.5 px-[11px] py-2 text-start text-label focus-visible:-outline-offset-3 aria-expanded:[&>svg:last-child]:rotate-180 lg:hidden" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>
        <ShoppingBag size={19} aria-hidden="true" className="text-accent" />
        <span>خلاصه سفارش <small className="block text-caption text-muted-foreground">{formatNumber(summary.itemCount)} کالا</small></span>
        <strong className="text-accent">{formatPrice(summary.estimatedTotal)}</strong>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      <div id={id} data-expanded={expanded} className="max-lg:data-[expanded=false]:hidden">
        <OrderSummary summary={summary} checkout>
          <Link href="/cart" className={`${cartTextActionClass} w-fit underline underline-offset-4`}>ویرایش سبد خرید</Link>
          <ul className={checkoutProductListClass}>
            {lines.map(({ item, product, variant, lineTotal, issue }) => product && variant && !issue && (
              <ItemPreview key={cartItemKey(item)} name={product.name} image={product.variantImages[variant.color] ?? product.image}
                color={variant.color} size={variant.size} quantity={item.quantity} total={lineTotal} />
            ))}
          </ul>
        </OrderSummary>
        <DiscountForm checkout couponCode={couponCode} products={products} summary={summary} />
      </div>
    </aside>
  );
});
