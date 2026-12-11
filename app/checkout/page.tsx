import Link from "next/link";
import { checkoutPageClass } from "@/features/checkout/styles";
import { Suspense } from "react";
import { Checkout } from "@/features/checkout/checkout";
import { getCheckoutProducts } from "@/features/checkout/catalog";
import { CheckoutHeading, CheckoutSkeleton } from "@/features/checkout/shell";

export default function CheckoutPage() {
  return (
    <div data-checkout-page className={checkoutPageClass}>
      <CheckoutHeading />
      <Suspense fallback={<CheckoutSkeleton />}>
        <Checkout products={getCheckoutProducts()} />
      </Suspense>
      <nav aria-label="راهنمای تکمیل سفارش، باز شدن در تب جدید" className="mt-4 flex flex-wrap gap-x-4 text-label text-accent [&>a]:inline-flex [&>a]:min-h-touch [&>a]:items-center [&>a:hover]:underline">
        <Link href="/shipping" target="_blank" rel="noopener">راهنمای ارسال</Link>
        <Link href="/support" target="_blank" rel="noopener">پشتیبانی</Link>
        <Link href="/terms" target="_blank" rel="noopener">شرایط استفاده</Link>
        <Link href="/privacy" target="_blank" rel="noopener">حریم خصوصی</Link>
        <span className="self-center text-muted-foreground">باز شدن در تب جدید</span>
      </nav>
    </div>
  );
}
