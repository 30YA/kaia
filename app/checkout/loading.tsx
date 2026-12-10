import { checkoutPageClass } from "@/features/checkout/styles";
import { CheckoutHeading, CheckoutSkeleton } from "@/features/checkout/shell";

export default function Loading() {
  return <div data-checkout-page className={checkoutPageClass}><CheckoutHeading /><CheckoutSkeleton /></div>;
}
