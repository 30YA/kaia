"use client";

import { ArrowLeft, CircleAlert, Tag, Truck } from "lucide-react";
import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { formatNumber, formatPrice } from "@/lib/format";
import { freeShippingMinimumToman } from "@/config/commerce";
import { couponMessages } from "../promotions/coupons";
import Link from "next/link";
import type { PricingProduct } from "./model";
import { isCheckoutReady, type CartSummary } from "./pricing";
import { cartPanelPaddingClass, cartSummaryRowsClass, cartSummaryTotalClass, cartTextActionClass } from "./styles";
import { useCart } from "./store";

export function FreeShipping({ summary }: { summary: CartSummary }) {
  const id = useId();
  return (
    <section className="mb-3 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-panel border border-border bg-muted p-[clamp(12px,1.5vw,17px)]" aria-label="پیشرفت ارسال رایگان">
      <Truck size={20} aria-hidden="true" className="shrink-0 text-accent" />
      <div className="min-w-0">
        <p id={id} className="text-label">
          {summary.shippingStatus === "free"
            ? "سفارش شما مشمول ارسال رایگان آزمایشی است."
            : <>فقط <strong className="text-accent">{formatPrice(summary.shippingRemaining)}</strong> تا ارسال رایگان آزمایشی فاصله داری.</>}
        </p>
        <progress aria-labelledby={id} value={summary.shippingProgress} max={freeShippingMinimumToman} className="mt-[9px] block h-[5px] w-full appearance-none overflow-hidden rounded-[20px] border-0 bg-surface text-accent [&::-webkit-progress-bar]:bg-surface [&::-webkit-progress-value]:rounded-[20px] [&::-webkit-progress-value]:bg-accent [&::-moz-progress-bar]:rounded-[20px] [&::-moz-progress-bar]:bg-accent motion-safe:[&::-webkit-progress-value]:[transition:width_var(--motion)]" />
      </div>
    </section>
  );
}

export function DiscountForm({ couponCode, summary, products, checkout = false }: {
  couponCode: string | null;
  summary: Pick<CartSummary, "coupon">;
  products: readonly PricingProduct[];
  checkout?: boolean;
}) {
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const removeRef = useRef<HTMLButtonElement>(null);
  const status = summary.coupon.status;
  const persistedMessage = couponCode && status !== "none" ? couponMessages[status] : "";
  const invalid = Boolean(error || (persistedMessage && status !== "active"));

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = useCart.getState().applyDiscount(input, products);
    if (result === "active") {
      setInput("");
      setError("");
      requestAnimationFrame(() => removeRef.current?.focus());
    } else {
      setError(result === "none" ? couponMessages.invalid : couponMessages[result]);
    }
  }

  return (
    <section className={`grid min-w-0 gap-2 ${checkout ? `border-bs border-border ${cartPanelPaddingClass}` : "rounded-panel border border-border bg-surface p-[clamp(14px,1.8vw,23px)] max-lg:row-start-1 lg:rounded-none lg:border-0 lg:border-bs lg:bg-transparent lg:p-0 lg:pt-[13px]"}`} aria-labelledby={`${id}-heading`}>
      <h3 id={`${id}-heading`} className="flex items-center gap-2 text-label"><Tag size={17} className="text-accent" aria-hidden="true" />کد تخفیف دارید؟</h3>
      {couponCode ? (
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-[7px]">
          <bdi dir="ltr" className="break-all font-bold text-accent">{couponCode}</bdi>
          <button ref={removeRef} type="button" className={`${cartTextActionClass} underline underline-offset-4`} onClick={() => {
            useCart.getState().removeDiscount();
            setError("");
            requestAnimationFrame(() => inputRef.current?.focus());
          }}>حذف کد</button>
        </div>
      ) : (
        <form className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-[7px]" onSubmit={apply}>
          <label htmlFor={id} className="sr-only">کد تخفیف</label>
          <input className="min-h-touch w-full rounded-panel border border-control bg-background px-2.5 text-start placeholder:text-end placeholder:text-muted-foreground placeholder:[direction:rtl] aria-invalid:border-error" ref={inputRef} id={id} dir="ltr" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={64}
            aria-invalid={Boolean(error)} aria-describedby={`${id}-message`} value={input} placeholder="کد تخفیف"
            onChange={(event) => { setInput(event.target.value); setError(""); }} />
          <button className="action border-control hover:bg-hover" type="submit">اعمال</button>
        </form>
      )}
      <p role="status" id={`${id}-message`} className={`text-caption empty:hidden ${invalid ? "text-error" : "text-success"}`}>{error || persistedMessage}</p>
    </section>
  );
}

type SummaryView = Omit<CartSummary, "shippingStatus" | "shippingCost"> & { shippingStatus: CartSummary["shippingStatus"] | "priced"; shippingCost: number | null };

export function OrderSummary({ summary, compact = false, checkout = false, children }: {
  summary: SummaryView;
  compact?: boolean;
  checkout?: boolean;
  children?: ReactNode;
}) {
  const id = useId();
  return (
    <section className={`grid min-w-0 gap-3.5 ${checkout
      ? `border-bs border-border lg:border-bs-0 ${cartPanelPaddingClass}`
      : compact
        ? `rounded-panel border border-border bg-muted ${cartPanelPaddingClass}`
        : "max-lg:rounded-panel max-lg:border max-lg:border-border max-lg:bg-surface max-lg:p-[clamp(14px,1.8vw,23px)]"
    }`} aria-labelledby={id}>
      <h2 id={id} className={compact ? "text-product" : `text-heading ${checkout ? "max-lg:sr-only" : ""}`}>خلاصه سفارش</h2>
      {children}
      <dl className={cartSummaryRowsClass}>
        <div><dt>تعداد کالاها</dt><dd>{formatNumber(summary.itemCount)}</dd></div>
        <div><dt>{summary.productDiscount ? "مجموع قیمت اولیه" : "مجموع کالاها"}</dt><dd>{formatPrice(summary.compareAtSubtotal)}</dd></div>
        {summary.productDiscount > 0 && <div><dt>تخفیف محصولات</dt><dd className="text-success">{formatPrice(summary.productDiscount)}</dd></div>}
        {summary.couponDiscount > 0 && <div><dt>تخفیف کد</dt><dd className="text-success">{formatPrice(summary.couponDiscount)}</dd></div>}
        <div><dt>هزینه ارسال</dt><dd className={summary.shippingCost === 0 ? "text-success" : undefined}>
          {summary.shippingCost === 0 ? "رایگان (آزمایشی)" : summary.shippingCost !== null ? formatPrice(summary.shippingCost)
            : checkout ? "پس از انتخاب روش ارسال محاسبه می‌شود." : "در مرحله بعد محاسبه می‌شود."}
        </dd></div>
      </dl>
      <div data-cart-summary-total className={cartSummaryTotalClass} aria-live={checkout ? "polite" : undefined}>
        <span>{summary.shippingCost === null ? "مبلغ کالاها پس از تخفیف" : checkout ? "مبلغ نهایی سفارش" : "مبلغ تخمینی سفارش"}</span>
        <strong className="text-accent">{formatPrice(summary.estimatedTotal)}</strong>
      </div>
      {compact && summary.coupon.status !== "none" && summary.coupon.status !== "active" &&
        <p className="text-caption text-error" role="status">{couponMessages[summary.coupon.status]}</p>}
      {(summary.invalidCount > 0 || !summary.priceValid) && <p className="flex items-start gap-2 text-caption text-error" role="status">
        <CircleAlert size={16} className="shrink-0" aria-hidden="true" />
        {!summary.priceValid ? "محاسبه مبلغ سبد ممکن نیست." : `${formatNumber(summary.invalidCount)} ردیف نیاز به اصلاح دارد و در مبلغ فعلی لحاظ نشده است.`}
      </p>}
    </section>
  );
}

export function CheckoutButton({ summary, className = "", mobile = false }: {
  summary: CartSummary;
  className?: string;
  mobile?: boolean;
}) {
  const id = useId();
  const buttonClass = `action action-primary w-full ${mobile ? "whitespace-normal px-[5px]" : ""}`;
  return (
    <div className={className}>
      {isCheckoutReady(summary) ? (
        <Link href="/checkout" className={buttonClass} aria-describedby={id}>
          ادامه ثبت سفارش<ArrowLeft size={17} className="shrink-0" aria-hidden="true" />
        </Link>
      ) : <button type="button" className={buttonClass} aria-describedby={id} disabled>ادامه ثبت سفارش</button>}
      <p id={id} className={`mt-1.5 text-center text-muted-foreground ${mobile ? "text-[.6875rem]" : "text-caption"}`}>{isCheckoutReady(summary) ? "تکمیل سفارش آزمایشی" : "برای ادامه، سبد خرید را اصلاح کن."}</p>
    </div>
  );
}
