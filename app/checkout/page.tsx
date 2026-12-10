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
    </div>
  );
}
