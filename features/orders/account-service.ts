import { demoAccounts } from "../auth/repository";
import { shippingMethods } from "../shipping/service";
import { isIdentifier, type MockOrder, type OrderItem, type OrderStatus, type PaymentStatus } from "./model";
import { readPayments, type CheckoutStorage } from "./repository";

export const orderLabels: Record<OrderStatus, string> = {
  pending: "در انتظار تأیید", confirmed: "ثبت شده", processing: "در حال آماده‌سازی",
  readyToShip: "آماده ارسال", shipped: "در حال ارسال", delivered: "تحویل داده شده", cancelled: "لغو شده",
};
export const paymentLabels: Record<PaymentStatus, string> = {
  unpaid: "پرداخت نشده", pending: "در انتظار پرداخت", paid: "پرداخت شده", failed: "ناموفق", cancelled: "لغو شده",
};
export const trackingSteps = ["confirmed", "processing", "readyToShip", "shipped", "delivered"] as const;
const active = new Set<OrderStatus>(trackingSteps.slice(0, -1));

export function orderEvents(order: MockOrder) {
  return order.events ?? [{ status: order.status, at: order.createdAt }];
}

export function trackingTimeline(order: MockOrder) {
  const events = orderEvents(order);
  if (order.status === "cancelled") {
    return events.map(({ status, at }) => ({ status, at: at as number | undefined, state: status === "cancelled" ? "current" : "completed" }));
  }
  const steps = order.status === "pending" ? (["pending", ...trackingSteps] as const) : trackingSteps;
  return steps.map((status) => {
    const at = events.find((event) => event.status === status)?.at;
    return { status, at, state: status === order.status ? "current" : at !== undefined ? "completed" : "future" };
  });
}

// Historical product data intentionally stays independent of the current catalog.
function snapshot(productId: string, productName: string, color: string, size: string, unitPrice: number): OrderItem {
  return { productId, productName, color, size, unitPrice, quantity: 1, lineTotal: unitPrice,
    variantId: `${productId}-${color}-${size}`, sku: `KAIA-${productId.toUpperCase()}-${color.toUpperCase()}-${size}`,
    image: { src: `/images/products/v2/${productId}.webp`, alt: productName } };
}

function fixture(number: number, date: string, status: OrderStatus, items: OrderItem[]): MockOrder {
  const suffix = String(number).padStart(12, "0");
  const createdAt = Date.parse(date);
  const lifecycle: OrderStatus[] = status === "cancelled" ? ["pending", "cancelled"] :
    trackingSteps.slice(0, trackingSteps.findIndex((step) => step === status) + 1);
  const events = lifecycle.map((step, index) => ({ status: step, at: createdAt + index * 6 * 3_600_000 }));
  const subtotal = items.reduce((total, item) => total + item.lineTotal, 0);
  const { id, title, eta, cost } = shippingMethods[0];
  return { id: `00000000-0000-4000-8000-${suffix}`, orderNumber: `KA-${suffix}`, userId: demoAccounts[0].id,
    createdAt, status, events, items, paymentStatus: status === "cancelled" ? "cancelled" : "paid",
    pricing: { subtotal, compareAtSubtotal: subtotal, discountedSubtotal: subtotal, productDiscount: 0,
      couponDiscount: 0, shippingCost: cost, finalTotal: subtotal + cost, currency: "toman" },
    shippingMethod: { id, title, eta }, paymentMethod: "mock-online", isMock: true,
    ...(status === "shipped" || status === "delivered" ? { trackingCode: `KA-DEMO-${suffix.slice(-4)}` } : {}),
  };
}

const sampleOrders = [
  fixture(7104, "2026-12-08T08:30:00Z", "processing", [snapshot("forest", "هودی جنگل", "olive", "M", 1_490_000), snapshot("moonrise", "تیشرت طلوع ماه", "black", "M", 750_000)]),
  fixture(7103, "2026-12-05T07:15:00Z", "readyToShip", [snapshot("alpine", "هودی کوهستان", "bone", "L", 1_490_000)]),
  fixture(7102, "2026-12-01T10:10:00Z", "shipped", [snapshot("wave", "تیشرت موج", "cream", "M", 750_000)]),
  fixture(7101, "2026-11-24T11:00:00Z", "delivered", [snapshot("orbit", "تیشرت مدار", "black", "M", 790_000), snapshot("silence", "تیشرت سکوت", "charcoal", "L", 650_000)]),
  fixture(7100, "2026-11-20T08:10:00Z", "cancelled", [snapshot("mountain", "تیشرت کوهستان", "bone", "M", 850_000)]),
];

export function getOrdersByUserId(storage: CheckoutStorage, userId: string) {
  const orders = readPayments(storage).flatMap(({ order }) => order?.userId === userId ? [order] : []);
  return [...orders, ...sampleOrders.filter((order) => order.userId === userId)]
    .sort((a, b) => b.createdAt - a.createdAt || b.id.localeCompare(a.id));
}

export function getOrderByIdForUser(orders: readonly MockOrder[], userId: string, id: string) {
  return isIdentifier(id) ? orders.find((order) => order.userId === userId && order.id === id) : undefined;
}

export const orderFilters = {
  all: "همه سفارش‌ها", active: "جاری", delivered: "تحویل داده شده", cancelled: "لغو شده",
} as const;
export type OrderFilter = keyof typeof orderFilters;

export function filterOrders(orders: readonly MockOrder[], filter: OrderFilter) {
  return filter === "all" ? orders : orders.filter(({ status }) => filter === "active" ? active.has(status) : status === filter);
}
