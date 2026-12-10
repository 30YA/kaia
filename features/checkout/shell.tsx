import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { checkoutCardClass, checkoutFieldsClass, checkoutGridClass } from "./styles";
import { CheckoutProgress } from "../cart/cart-shell";

export function CheckoutHeading() {
  return (
    <header className="relative isolate overflow-hidden rounded-panel bg-surface sm:after:pointer-events-none sm:after:absolute sm:after:inset-0 sm:after:bg-[linear-gradient(to_left,var(--campaign-base)_15%,transparent_85%)]">
      <Image src="/images/brand/v2/alpine.webp" alt="" fill sizes="(max-width: 639px) 1px, (max-width: 1440px) 90vw, 1340px" className="hidden object-[50%_46%] opacity-[.54] sm:block" />
      <div className="grid justify-items-start gap-[5px] p-[clamp(12px,2.4vw,24px)] sm:relative sm:z-1 sm:text-campaign-foreground">
        <Link href="/cart" className="inline-flex min-h-touch items-center gap-[7px] text-label text-muted-foreground hover:text-accent sm:text-campaign-accent sm:hover:text-campaign-accent"><ArrowRight size={17} aria-hidden="true" />بازگشت به سبد خرید</Link>
        <h1 className="text-[clamp(1.8rem,3.8vw,3rem)] leading-tight">تکمیل سفارش</h1>
        <p className="text-label">چند قدم تا رسیدن انتخاب‌هایت به دستت.</p>
      </div>
    </header>
  );
}

export function CheckoutSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">در حال بارگذاری تسویه‌حساب…</span>
      <div aria-hidden="true">
        <CheckoutProgress activeStep={1} />
        <div className={checkoutGridClass}>
          <div className={`${checkoutCardClass} grid gap-4`}>
            <div className="h-7 w-40 rounded bg-muted" />
            <div className={`${checkoutFieldsClass} sm:grid-cols-2`}>{[1, 2, 3, 4].map((id) => <div key={id} className="h-12 rounded bg-muted" />)}</div>
            <div className="h-44 rounded bg-muted" />
            <div className="h-12 w-40 rounded bg-muted" />
          </div>
          <div className={`${checkoutCardClass} grid gap-4`}>
            <div className="h-7 w-36 rounded bg-muted" />
            <div className="h-24 rounded bg-muted" />
            <div className="h-28 rounded bg-muted" />
          </div>
        </div>
      </div>
    </div>
  );
}
