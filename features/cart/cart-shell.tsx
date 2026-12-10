import Link from "next/link";
import { Check, ChevronLeft, CreditCard, MapPin, ShoppingBag } from "lucide-react";
import type { ReactNode } from "react";
import { cartGridClass, cartLineClass, cartLineLayoutClass, cartPhotoClass } from "./styles";

const steps = [
  { title: "سبد خرید", icon: ShoppingBag, href: "/cart" },
  { title: "اطلاعات ارسال", icon: MapPin, href: "/checkout?step=shipping" },
  { title: "بررسی و پرداخت", icon: CreditCard },
];

export function CheckoutProgress({ activeStep }: { activeStep: 0 | 1 | 2 }) {
  return (
    <ol aria-label="مراحل ثبت سفارش" className="my-[clamp(20px,3vw,34px)] grid grid-cols-3 rounded-panel border border-border bg-surface px-[clamp(8px,2vw,24px)] py-[clamp(12px,2vw,22px)]">
      {steps.map(({ title, icon: Icon, href }, index) => {
        const completed = index < activeStep;
        const content = <><span className={`grid size-8 shrink-0 place-items-center rounded-full border sm:size-9 ${index === activeStep ? "border-primary bg-primary text-primary-foreground" : "border-control"}`}>{completed ? <Check size={17} aria-hidden="true" /> : <Icon size={17} aria-hidden="true" />}</span><span>{title}</span></>;
        return (
          <li key={title} aria-current={index === activeStep ? "step" : undefined} className="relative flex min-w-0 items-center justify-center gap-[.55rem] text-center text-caption text-muted-foreground not-first:border-s not-first:border-border current:font-bold current:text-accent max-sm:flex-col sm:text-label">
            {completed && href ? <Link className="inline-flex min-h-touch items-center gap-[inherit] text-accent max-sm:flex-col max-sm:justify-center" href={href}>{content}</Link> : content}
          </li>
        );
      })}
    </ol>
  );
}

export function CartShell({ children }: { children: ReactNode }) {
  return (
    <div className="shell pt-[clamp(12px,2vw,24px)] pb-section">
      <nav aria-label="مسیر صفحه" className="flex items-center gap-2 text-caption text-muted-foreground">
        <Link href="/" className="inline-flex min-h-touch items-center hover:text-accent">خانه</Link>
        <ChevronLeft size={13} aria-hidden="true" />
        <span aria-current="page">سبد خرید</span>
      </nav>
      <header className="pt-[clamp(8px,1.7vw,22px)]">
        <h1 id="cart-heading" tabIndex={-1} className="scroll-mbs-[86px] text-[length:var(--text-page)] leading-[1.25]">سبد خرید شما</h1>
        <p className="mt-2 text-label text-muted-foreground">محصولات انتخاب‌شده‌ات را بررسی کن و برای تکمیل سفارش آماده شو.</p>
      </header>
      <CheckoutProgress activeStep={0} />
      {children}
    </div>
  );
}

export function CartSkeleton() {
  return (
    <div className={cartGridClass} role="status">
      <span className="sr-only">در حال بارگذاری سبد خرید…</span>
      <div aria-hidden="true" className="grid gap-3">
        <div className="h-[68px] rounded-panel border border-border bg-muted" />
        <div className={`${cartLineClass} ${cartLineLayoutClass}`}>
          <div className={cartPhotoClass} />
          <div className="grid content-center gap-3">
            <div className="h-5 w-3/4 rounded bg-muted" />
            <div className="h-4 w-1/2 rounded bg-muted" />
            <div className="h-touch w-28 rounded bg-muted" />
          </div>
        </div>
        <div className={`${cartLineClass} ${cartLineLayoutClass}`}>
          <div className={cartPhotoClass} />
          <div className="grid content-center gap-3">
            <div className="h-5 w-3/4 rounded bg-muted" />
            <div className="h-4 w-1/2 rounded bg-muted" />
            <div className="h-touch w-28 rounded bg-muted" />
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="grid gap-5 rounded-panel border border-border bg-surface p-5">
        <div className="h-7 w-1/2 rounded bg-muted" />
        <div className="h-40 rounded bg-muted" />
        <div className="h-touch rounded bg-muted" />
      </div>
    </div>
  );
}
