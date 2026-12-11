"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Ban, Check, CircleAlert, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BrandMark } from "@/components/ui/brand";
import { formatDate, formatNumber, formatPrice } from "@/lib/format";
import { cartSummaryRowsClass, cartSummaryTotalClass } from "../cart/styles";
import { checkoutFactsClass, checkoutProductListClass } from "../checkout/styles";
import { synchronizePurchasedCart } from "../cart/store";
import { clearCheckoutSession } from "../checkout/session";
import { resetCheckoutDraft, useCheckoutDraft } from "../checkout/draft";
import { mockPaymentMethod } from "../payments/model";
import { getPaymentResult, withCheckoutLock } from "../payments/service";
import { useAuthSession } from "../auth/session-provider";
import { ItemPreview } from "./item-preview";
import type { MockOrder } from "./model";

type Result = { type: "success"; order: MockOrder } | { type: "failed" | "cancelled" | "missing" | "storage" };

const resultLayoutClass = "shell relative isolate grid min-h-[58vh] justify-items-center py-section";
const resultCardClass = "w-full max-w-[660px]";
const resultActionsClass = "mt-5 flex flex-wrap justify-center gap-[9px] [&>.action]:whitespace-normal";

export function ResultSkeleton() {
  return (
    <div role="status" className={resultLayoutClass}>
      <span className="sr-only">در حال بررسی نتیجه سفارش آزمایشی…</span>
      <div aria-hidden="true" className={`${resultCardClass} grid gap-5`}>
        <div className="mx-auto size-16 rounded-full bg-muted" />
        <div className="mx-auto h-8 w-2/3 rounded bg-muted" />
        <div className="h-24 rounded bg-muted" />
      </div>
    </div>
  );
}

function Success({ order }: { order: MockOrder }) {
  const count = order.items.reduce((total, item) => total + item.quantity, 0);
  return (
    <>
      <div className="my-5 grid gap-[15px] rounded-panel border border-border bg-surface p-[clamp(14px,2.6vw,26px)]" id="order-summary">
        <h2 className="text-heading">خلاصه سفارش</h2>
        <dl className={checkoutFactsClass}>
          <div><dt>شماره سفارش</dt><dd><bdi dir="ltr">{order.orderNumber}</bdi></dd></div>
          <div><dt>تاریخ ثبت</dt><dd>{formatDate(order.createdAt)}</dd></div>
          <div><dt>روش پرداخت</dt><dd>{mockPaymentMethod.title}</dd></div>
          <div><dt>روش ارسال</dt><dd>{order.shippingMethod.title}</dd></div>
          <div><dt>تعداد کالاها</dt><dd>{formatNumber(count)} عدد</dd></div>
        </dl>
        <ul className={checkoutProductListClass}>
          {order.items.map((item) => <ItemPreview key={`${item.productId}-${item.variantId}`} name={item.productName}
            image={item.image} color={item.color} size={item.size} quantity={item.quantity} total={item.lineTotal} />)}
        </ul>
        <dl className={cartSummaryRowsClass}>
          {order.pricing.productDiscount > 0 && <div><dt>تخفیف محصولات</dt><dd>{formatPrice(order.pricing.productDiscount)}</dd></div>}
          {order.pricing.couponDiscount > 0 && <div><dt>تخفیف کد</dt><dd>{formatPrice(order.pricing.couponDiscount)}</dd></div>}
          <div><dt>هزینه ارسال آزمایشی</dt><dd>{order.pricing.shippingCost ? formatPrice(order.pricing.shippingCost) : "رایگان"}</dd></div>
        </dl>
        <div className={cartSummaryTotalClass}><span>مبلغ سفارش آزمایشی</span><strong className="text-accent">{formatPrice(order.pricing.finalTotal)}</strong></div>
      </div>
      <div className={resultActionsClass}>
        {order.userId && <Link href={`/account/orders/${order.id}`} className="action border-control hover:bg-hover">مشاهده و پیگیری سفارش</Link>}
        <Link href="/products" className="action action-primary">ادامه خرید<ArrowLeft size={17} aria-hidden="true" /></Link>
      </div>
    </>
  );
}

const copy = {
  success: { title: "سفارش آزمایشی شما با موفقیت ثبت شد.", description: "ممنون که کایا رو انتخاب کردی.", icon: Check },
  failed: { title: "پرداخت آزمایشی ناموفق بود.", description: "سفارش شما ثبت نهایی نشده است. می‌توانید دوباره تلاش کنید.", icon: CircleAlert },
  cancelled: { title: "پرداخت لغو شد.", description: "محصولات انتخاب‌شده همچنان در سبد خرید شما هستند.", icon: Ban },
  missing: { title: "اطلاعات این سفارش آزمایشی در دسترس نیست.", description: "برای شروع دوباره می‌توانید به سبد خرید یا فهرست محصولات بروید.", icon: ShoppingBag },
  storage: { title: "بازیابی نتیجه سفارش ممکن نشد.", description: "دسترسی مرورگر به داده‌های این سایت را بررسی کنید و دوباره تلاش کنید.", icon: CircleAlert },
};

export function OrderResult() {
  const { auth } = useAuthSession();
  const search = useSearchParams();
  const attempt = search.get("attempt");
  if (auth.status === "initializing") return <ResultSkeleton />;
  const userId = auth.status === "authenticated" ? auth.user.id : undefined;
  const sessionKey = auth.status === "authenticated" ? auth.session.sessionId : auth.status;
  return <ScopedOrderResult key={JSON.stringify([sessionKey, attempt])} attempt={attempt} userId={userId} />;
}

function ScopedOrderResult({ attempt, userId }: { attempt: string | null; userId?: string }) {
  const [, setDraft] = useCheckoutDraft();
  const [result, setResult] = useState<Result>();
  const [retry, setRetry] = useState(0);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    let current = true;
    withCheckoutLock<Result>(async () => {
      if (!current) return { type: "missing" };
      const record = getPaymentResult(localStorage, attempt);
      if (!record) return { type: "missing" };
      if (record.attempt.status === "success" && record.order) {
        if (record.order.userId && record.order.userId !== userId) return { type: "missing" };
        await synchronizePurchasedCart(record.order);
        clearCheckoutSession(record.attempt.sessionId, record.order.userId);
        return { type: "success", order: record.order };
      }
      if (record.attempt.status === "failed" || record.attempt.status === "cancelled") return { type: record.attempt.status };
      return { type: "missing" };
    }).then((result) => {
      if (!current) return;
      if (result.type === "success") setDraft(resetCheckoutDraft());
      setResult(result);
      requestAnimationFrame(() => { if (current) titleRef.current?.focus({ preventScroll: true }); });
    }).catch(() => {
      if (!current) return;
      setResult({ type: "storage" });
      requestAnimationFrame(() => { if (current) titleRef.current?.focus({ preventScroll: true }); });
    });
    return () => { current = false; };
  }, [attempt, retry, setDraft, userId]);

  if (!result) return <ResultSkeleton />;
  const { title, description, icon: Icon } = copy[result.type];
  return (
    <section className={`${resultLayoutClass} ${result.type === "success" ? "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:bg-[url(/images/brand/v2/contours.svg)] before:bg-[length:min(1100px,100%)_auto] before:bg-top before:bg-no-repeat before:opacity-[.24]" : ""}`} aria-labelledby="checkout-result-heading">
      {result.type === "success" && <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[min(45%,300px)] opacity-[.15] [mask-image:linear-gradient(transparent,black)]" aria-hidden="true">
        <Image src="/images/brand/v2/alpine.webp" alt="" fill sizes="100vw" />
      </div>}
      <div className={resultCardClass}>
        <div className="grid justify-items-center gap-[9px] text-center">
          <div className={`grid size-[70px] place-items-center rounded-full border border-control bg-surface ${result.type === "failed" ? "text-error" : "text-accent"}`}><Icon size={34} aria-hidden="true" /></div>
          <BrandMark className="w-9 text-accent" />
          <h1 id="checkout-result-heading" ref={titleRef} tabIndex={-1} className="text-[clamp(1.55rem,3.8vw,2.4rem)] leading-snug">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
          {result.type === "success" && <p className="text-label">این سفارش آزمایشی است و هیچ پرداخت یا ارسال واقعی انجام نشده است.</p>}
        </div>
        {result.type === "success" ? <Success order={result.order} /> : (
          <div className={resultActionsClass}>
            {result.type === "storage" ? (
              <button type="button" className="action action-primary" onClick={() => { setResult(undefined); setRetry(retry + 1); }}>تلاش دوباره</button>
            ) : result.type === "failed" || result.type === "cancelled" ? (
              <Link href="/checkout?step=review" className="action action-primary">{result.type === "failed" ? "تلاش دوباره" : "ادامه ثبت سفارش"}</Link>
            ) : <Link href="/products" className="action action-primary">مشاهده محصولات</Link>}
            <Link href="/cart" className="action border-control hover:bg-hover">بازگشت به سبد خرید</Link>
          </div>
        )}
      </div>
    </section>
  );
}
