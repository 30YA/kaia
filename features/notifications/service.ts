import type { Ticket } from "../support/model";
import { orderEvents, orderLabels } from "../orders/account-service";
import { asRecord, type MockOrder } from "../orders/model";

export type NotificationType = "orders" | "brand" | "support";
export type Preferences = Record<NotificationType, boolean>;
export type ReadReceipt = Record<string, number>;
export type Notification = {
  id: string; userId: string; type: NotificationType; title: string; description: string;
  createdAt: number; readAt?: number; relatedOrderId?: string; relatedTicketId?: string; isMock: true;
};

export const defaultPreferences: Preferences = { orders: true, brand: true, support: true };
export const notificationStorageKey = (userId: string) => `kaia-notifications:${userId}`;

export function readNotificationState(raw: string | null) {
  const initial = { preferences: defaultPreferences, receipts: {} as ReadReceipt };
  if (!raw) return initial;
  try {
    const { version, preferences, receipts } = asRecord(JSON.parse(raw));
    if (version !== 1) return initial;
    const { orders, brand, support } = asRecord(preferences);
    return { preferences: { orders: typeof orders === "boolean" ? orders : true, brand: typeof brand === "boolean" ? brand : true, support: typeof support === "boolean" ? support : true },
      receipts: Object.fromEntries(Object.entries(asRecord(receipts)).filter(([id, value]) =>
        /^(brand-v2|[\da-f-]{36}:(confirmed|pending|processing|readyToShip|shipped|delivered|cancelled))$/.test(id) &&
        typeof value === "number" && Number.isSafeInteger(value) && value >= 0)) as ReadReceipt };
  } catch { return initial; }
}

export function getNotifications(userId: string, orders: readonly MockOrder[], preferences: Preferences, receipts: ReadReceipt, tickets: readonly Ticket[] = []) {
  const rows = new Map<string, Notification>();
  if (preferences.brand) rows.set("brand-v2", {
    id: "brand-v2", userId, type: "brand", title: "به فضای شخصی کایا خوش اومدی",
    description: "سفارش‌های آزمایشی و طرح‌های دلخواهت را از پیشخوان دنبال کن.",
    createdAt: Date.parse("2026-11-19T10:00:00Z"), isMock: true,
  });
  if (preferences.orders) for (const order of orders) {
    if (order.userId !== userId) continue;
    for (const event of orderEvents(order)) {
      const id = `${order.id}:${event.status}`;
      rows.set(id, { id, userId, type: "orders", title: orderLabels[event.status], description: "وضعیت سفارش آزمایشی کایا",
        createdAt: event.at, relatedOrderId: order.id, isMock: true });
    }
  }
  if (preferences.support) for (const ticket of tickets) {
    if (ticket.userId !== userId) continue;
    const add = (event: string, title: string, createdAt: number) => {
      const id = `support:${ticket.id}:${event}`;
      rows.set(id, { id, userId, type: "support", title, createdAt, relatedTicketId: ticket.id,
        description: "اعلان درخواست پشتیبانی آزمایشی کایا", isMock: true });
    };
    add("created", "درخواست آزمایشی ثبت شد", ticket.createdAt);
    for (const message of ticket.messages) {
      if (message.sender === "support") add(message.id, "پاسخ نمونهٔ پشتیبانی", message.createdAt);
    }
    if (ticket.closedAt !== undefined) add("closed", "درخواست آزمایشی بسته شد", ticket.closedAt);
  }
  return [...rows.values()].map((row) => ({ ...row, readAt: receipts[row.id] })).sort((a, b) => b.createdAt - a.createdAt);
}

export function getUnreadCount(rows: readonly Notification[]) {
  return rows.filter(({ readAt }) => readAt === undefined).length;
}

export function markNotificationsRead(receipts: ReadReceipt, rows: readonly Notification[], now: number) {
  return { ...receipts, ...Object.fromEntries(rows.map(({ id }) => [id, receipts[id] ?? now])) };
}
