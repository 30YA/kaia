import type { CartItem } from "../cart/model";
import type { MockOrder, OrderItem } from "../orders/model";
import { mockPaymentMethod } from "../payments/model";
import type { CheckoutProduct } from "./catalog";
import { checkoutQuote, validateShipping, type ShippingForm } from "./model";

export function reviewedCheckout(
  cart: { items: readonly CartItem[]; couponCode: string | null },
  products: readonly CheckoutProduct[],
  form: ShippingForm,
  payment: string,
) {
  if (payment !== mockPaymentMethod.id || Object.keys(validateShipping(form)).length) return undefined;
  const quote = checkoutQuote(cart.items, products, cart.couponCode, form);
  if (!quote.ready || !quote.method || quote.summary.shippingCost === null) return undefined;
  return { ...quote, method: quote.method, shippingCost: quote.summary.shippingCost };
}

export function createOrderSnapshot(quote: NonNullable<ReturnType<typeof reviewedCheckout>>, userId?: string): MockOrder {
  const { lines, summary, method, shippingCost } = quote;
  const items = lines.map(({ item, product, variant, unitPrice, lineTotal }): OrderItem => {
    if (!product || !variant || unitPrice === undefined) throw new Error("Unresolved order line");
    return {
      productId: item.productId, variantId: item.variantId, quantity: item.quantity, productName: product.name,
      sku: variant.sku, image: { ...(product.variantImages[variant.color] ?? product.image) },
      color: variant.color, size: variant.size, unitPrice, lineTotal,
    };
  });

  const id = crypto.randomUUID();
  return {
    id,
    ...(userId ? { userId } : {}),
    orderNumber: `KA-${id.replaceAll("-", "").slice(0, 12).toUpperCase()}`,
    createdAt: Date.now(),
    status: "confirmed",
    paymentStatus: "paid",
    items,
    pricing: {
      compareAtSubtotal: summary.compareAtSubtotal, subtotal: summary.subtotal, productDiscount: summary.productDiscount,
      couponDiscount: summary.couponDiscount, discountedSubtotal: summary.discountedSubtotal, shippingCost,
      finalTotal: summary.estimatedTotal, currency: summary.currency,
    },
    shippingMethod: { id: method.id, title: method.title, eta: method.eta },
    paymentMethod: mockPaymentMethod.id,
    isMock: true,
  };
}
