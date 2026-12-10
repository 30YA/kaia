import { isMoney, isQuantity } from "../cart/model";
import type { CartSummary } from "../cart/pricing";
import type { Product } from "../products/types";
import { shippingMethods, type ShippingMethod } from "../shipping/service";
import { mockPaymentMethod } from "../payments/model";

export interface OrderItem {
  productId: string;
  variantId: string;
  productName: string;
  sku: string;
  image: Product["image"];
  color: string;
  size: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export type OrderPricing = Pick<CartSummary, "compareAtSubtotal" | "subtotal" | "productDiscount" | "couponDiscount" | "discountedSubtotal"> & {
  shippingCost: number;
  finalTotal: number;
  currency: "toman";
};

export const orderStatuses = ["pending", "confirmed", "processing", "readyToShip", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof orderStatuses)[number];
export const paymentStatuses = ["unpaid", "pending", "paid", "failed", "cancelled"] as const;
export type PaymentStatus = (typeof paymentStatuses)[number];
export type OrderEvent = { status: OrderStatus; at: number };

export interface MockOrder {
  id: string;
  orderNumber: string;
  createdAt: number;
  userId?: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  events?: readonly OrderEvent[];
  trackingCode?: string;
  items: readonly OrderItem[];
  pricing: OrderPricing;
  shippingMethod: { id: ShippingMethod["id"]; title: string; eta: string };
  paymentMethod: typeof mockPaymentMethod.id;
  isMock: true;
}

export function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

export const isIdentifier = (value: unknown): value is string =>
  typeof value === "string" && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(value);

function isOrderItem(value: unknown): value is OrderItem {
  const { productId, variantId, productName, sku, image, color, size, quantity, unitPrice, lineTotal } = asRecord(value);
  const { src, alt } = asRecord(image);
  return [productId, variantId, productName, sku, color, size].every((field) => typeof field === "string" && field.length > 0) &&
    typeof src === "string" && /^\/images\/products\/[\w/.-]+\.(?:webp|avif|png|jpe?g)$/.test(src) && !src.includes("..") &&
    typeof alt === "string" && isQuantity(quantity) && isMoney(unitPrice) && isMoney(lineTotal) && lineTotal === unitPrice * quantity;
}

function isOrderPricing(value: unknown): value is OrderPricing {
  const { compareAtSubtotal, subtotal, productDiscount, couponDiscount, discountedSubtotal, shippingCost, finalTotal, currency } = asRecord(value);
  return isMoney(compareAtSubtotal) && isMoney(subtotal) && isMoney(productDiscount) && isMoney(couponDiscount) &&
    isMoney(discountedSubtotal) && isMoney(shippingCost) && isMoney(finalTotal) && currency === "toman" &&
    subtotal + productDiscount === compareAtSubtotal && discountedSubtotal + couponDiscount === subtotal &&
    discountedSubtotal + shippingCost === finalTotal;
}

export function isMockOrder(value: unknown): value is MockOrder {
  const { id, orderNumber, createdAt, userId, status, paymentStatus, items, pricing, shippingMethod, paymentMethod, isMock } = asRecord(value);
  const shipping = asRecord(shippingMethod);
  return isIdentifier(id) && typeof orderNumber === "string" && /^KA-[A-F0-9]{12}$/.test(orderNumber) &&
    isMoney(createdAt) && createdAt <= 8.64e15 && status === "confirmed" && paymentStatus === "paid" &&
    (userId === undefined || typeof userId === "string" && /^demo-[a-z-]+$/.test(userId)) &&
    Array.isArray(items) && items.length > 0 && items.every(isOrderItem) && isOrderPricing(pricing) &&
    linesSubtotal(items) === pricing.subtotal && shippingMethods.some((method) => method.id === shipping.id) &&
    typeof shipping.title === "string" && typeof shipping.eta === "string" &&
    paymentMethod === mockPaymentMethod.id && isMock === true;
}

function linesSubtotal(items: readonly OrderItem[]) {
  return items.reduce((total, { lineTotal }) => total + lineTotal, 0);
}
