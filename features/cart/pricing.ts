import { freeShippingMinimumToman } from "../../config/commerce";
import { evaluateCoupon } from "../promotions/coupons";
import { variantPrice } from "../products/pricing";
import type { ProductVariant } from "../products/types";
import { isMoney, isQuantity, totalQuantity, type CartItem, type CartProduct, type PricingProduct } from "./model";

function lineIssue(item: CartItem, product?: PricingProduct, variant?: ProductVariant) {
  if (!product) return "product";
  if (!variant) return "variant";
  if (!isQuantity(variant.stock)) return "stock";
  if (!isQuantity(item.quantity) || item.quantity > variant.stock) return "quantity";
}

export function resolveCart<P extends PricingProduct>(items: readonly CartItem[], products: readonly P[]) {
  const byId = new Map(products.map((product) => [product.id, product]));
  return items.map((item) => {
    const product = byId.get(item.productId);
    const variant = product?.variants.find(({ id }) => id === item.variantId);
    const price = product && variant ? variantPrice(product, variant) : undefined;
    const unitPrice = price && isMoney(price.priceToman) ? price.priceToman : undefined;
    const compareAt = price?.compareAtPriceToman;
    const previousPrice = isMoney(compareAt) && unitPrice !== undefined && compareAt > unitPrice ? compareAt : unitPrice;
    const issue = lineIssue(item, product, variant);
    const lineTotal = (unitPrice ?? 0) * item.quantity;
    const compareAtTotal = (previousPrice ?? 0) * item.quantity;
    const priceValid = unitPrice !== undefined && isMoney(lineTotal) && isMoney(compareAtTotal);
    const priceChanged = Boolean(priceValid && item.observedPrice && (
      item.observedPrice.priceToman !== unitPrice ||
      Math.max(item.observedPrice.priceToman, item.observedPrice.compareAtPriceToman ?? 0) !== previousPrice
    ));

    return {
      item, product, variant, unitPrice, previousPrice, priceChanged, categoryId: product?.categoryId,
      issue: issue ?? (priceValid ? undefined : "price" as const),
      lineTotal: priceValid ? lineTotal : 0,
      compareAtTotal: priceValid ? compareAtTotal : 0,
    };
  });
}

export type CartLine = ReturnType<typeof resolveCart<CartProduct>>[number];

export function summarizeCart(lines: readonly Pick<CartLine, "item" | "issue" | "lineTotal" | "compareAtTotal" | "categoryId">[], couponCode: string | null, now = Date.now()) {
  const { subtotal, compareAtSubtotal, invalidCount } = lines.reduce((totals, line) => {
    if (line.issue) return { ...totals, invalidCount: totals.invalidCount + 1 };
    return {
      ...totals,
      subtotal: totals.subtotal + line.lineTotal,
      compareAtSubtotal: totals.compareAtSubtotal + line.compareAtTotal,
    };
  }, { subtotal: 0, compareAtSubtotal: 0, invalidCount: 0 });
  const priceValid = isMoney(subtotal) && isMoney(compareAtSubtotal);
  const safeSubtotal = priceValid ? subtotal : 0;
  const safeCompareAt = priceValid ? compareAtSubtotal : 0;
  const productDiscount = safeCompareAt - safeSubtotal;
  const coupon = evaluateCoupon(couponCode, safeSubtotal, now, lines);
  const discountedSubtotal = safeSubtotal - coupon.amount;
  const freeShipping = discountedSubtotal >= freeShippingMinimumToman;
  const shippingCost = freeShipping ? 0 : null;

  return {
    itemCount: totalQuantity(lines.map(({ item }) => item)),
    uniqueItemCount: lines.length,
    invalidCount, priceValid,
    subtotal: safeSubtotal,
    compareAtSubtotal: safeCompareAt,
    productDiscount,
    coupon,
    couponDiscount: coupon.amount,
    totalDiscount: productDiscount + coupon.amount,
    discountedSubtotal,
    shippingCost,
    shippingStatus: freeShipping ? "free" : "pending",
    shippingProgress: Math.min(discountedSubtotal, freeShippingMinimumToman),
    shippingRemaining: Math.max(0, freeShippingMinimumToman - discountedSubtotal),
    estimatedTotal: discountedSubtotal + (shippingCost ?? 0),
    currency: "toman",
  } as const;
}

export type CartSummary = ReturnType<typeof summarizeCart>;

export function isCheckoutReady(summary: CartSummary) {
  return summary.uniqueItemCount > 0 && summary.invalidCount === 0 && summary.priceValid;
}
