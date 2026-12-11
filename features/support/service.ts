import type { AuthState } from "../auth/model";
import { demoAccounts } from "../auth/repository";
import { getOrderByIdForUser } from "../orders/account-service";
import { isIdentifier, type MockOrder } from "../orders/model";
import {
  ticketCategories, type Ticket, type TicketCategory, type TicketErrors, type TicketInput, type TicketMessage,
} from "./model";

const fixtureId = "00000000-0000-4000-8000-000000008501";
const createdAt = Date.parse("2026-12-09T08:30:00Z");
const responseAt = Date.parse("2026-12-09T10:00:00Z");
const fixture: Ticket = {
  id: fixtureId, ticketNumber: "KA-S-000000008501", userId: demoAccounts[0].id, category: "sizing",
  subject: "راهنمای انتخاب سایز هودی", status: "awaitingCustomer", createdAt, updatedAt: responseAt, isMock: true,
  messages: [
    { id: `${fixtureId}:question`, ticketId: fixtureId, sender: "customer", content: "برای مقایسهٔ اندازه‌های هودی از کجا شروع کنم؟", createdAt, isMock: true },
    { id: `${fixtureId}:sample-reply`, ticketId: fixtureId, sender: "support", content: "پاسخ نمونهٔ کایا: هودی راحتت را روی سطح صاف پهن کن. عرض سینه را از زیر بغل تا زیر بغل بگیر و با جدول همان محصول مقایسه کن.", createdAt: responseAt, isMock: true },
  ],
};

export function getTicketsByUserId(overrides: readonly Ticket[], userId: string) {
  const owned = overrides.filter((ticket) => ticket.userId === userId);
  return [...owned, ...(fixture.userId === userId && !owned.some(({ id }) => id === fixture.id) ? [fixture] : [])]
    .sort((a, b) => b.updatedAt - a.updatedAt || a.id.localeCompare(b.id));
}

export function getTicketByIdForUser(tickets: readonly Ticket[], userId: string, id: string) {
  if (!isIdentifier(id)) return undefined;
  return getTicketsByUserId(tickets, userId).find((ticket) => ticket.id === id);
}

export function isTicketCategory(value: string): value is TicketCategory {
  return Object.hasOwn(ticketCategories, value);
}

function activeUser(auth: AuthState, now: number) {
  return auth.status === "authenticated" && auth.session.userId === auth.user.id &&
    auth.session.createdAt <= now && auth.session.expiresAt > now ? auth.user.id : undefined;
}

const sessionError = { ok: false as const, message: "اعتبار نشست آزمایشی به پایان رسیده است. دوباره وارد حساب شو." };
const ticketError = { ok: false as const, message: "درخواست موردنظر در دسترس نیست یا بسته شده است." };

export function validateTicket(input: TicketInput, orders: readonly MockOrder[], userId: string) {
  const errors: TicketErrors = {};
  const { category, orderId } = input;
  const subject = input.subject.trim();
  const description = input.description.trim();
  if (!isTicketCategory(category)) errors.category = "دسته‌بندی درخواست را انتخاب کن.";
  if (orderId && !getOrderByIdForUser(orders, userId, orderId)) errors.orderId = "سفارش انتخاب‌شده در این حساب در دسترس نیست.";
  if (!orderId && isTicketCategory(category) && ticketCategories[category].needsOrder) errors.orderId = "برای این دسته یک سفارش انتخاب کن.";
  if (subject.length < 3 || subject.length > 100) errors.subject = "عنوان را بین ۳ تا ۱۰۰ نویسه وارد کن.";
  if (!description || description.length > 2000) errors.description = "توضیحات را بین ۱ تا ۲۰۰۰ نویسه وارد کن.";
  return errors;
}

function ticketMessage(ticketId: string, sender: TicketMessage["sender"], content: string, now: number, id = crypto.randomUUID()) {
  return { id, ticketId, sender, content, createdAt: now, isMock: true as const };
}

export function createTicket(
  auth: AuthState, tickets: readonly Ticket[], orders: readonly MockOrder[], input: TicketInput, submissionId: string, now: number,
) {
  const userId = activeUser(auth, now);
  if (!userId) return sessionError;
  if (!isIdentifier(submissionId) || submissionId === fixtureId) return { ok: false as const, message: "شناسهٔ ثبت آزمایشی معتبر نیست." };
  const existing = tickets.find(({ id }) => id === submissionId);
  if (existing) return existing.userId === userId ? { ok: true as const, ticket: existing } : ticketError;
  const errors = validateTicket(input, orders, userId);
  if (Object.keys(errors).length || !isTicketCategory(input.category)) {
    return { ok: false as const, errors, message: "فیلدهای درخواست را بررسی کن." };
  }
  const ticket: Ticket = {
    id: submissionId, ticketNumber: `KA-S-${submissionId.replaceAll("-", "").slice(0, 12).toUpperCase()}`,
    userId, category: input.category, subject: input.subject.trim(), status: "open",
    relatedOrderId: input.orderId || undefined, createdAt: now, updatedAt: now, isMock: true,
    messages: [ticketMessage(submissionId, "customer", input.description.trim(), now)],
  };
  return { ok: true as const, ticket };
}

export function addTicketMessage(auth: AuthState, tickets: readonly Ticket[], id: string, value: string, messageId: string, now: number) {
  const userId = activeUser(auth, now);
  if (!userId) return sessionError;
  const ticket = getTicketByIdForUser(tickets, userId, id);
  if (!ticket || ticket.status === "closed" || ticket.status === "resolved") return ticketError;
  const content = value.trim();
  if (!content || content.length > 2000) return { ok: false as const, message: "متن پیام را بین ۱ تا ۲۰۰۰ نویسه وارد کن." };
  if (!isIdentifier(messageId)) return { ok: false as const, message: "شناسهٔ پیام آزمایشی معتبر نیست." };
  if (ticket.messages.some(({ id }) => id === messageId)) return { ok: true as const, ticket };
  return { ok: true as const, ticket: {
    ...ticket, status: "awaitingSupport" as const, updatedAt: now,
    messages: [...ticket.messages, ticketMessage(id, "customer", content, now, messageId)],
  } };
}

export function closeTicket(auth: AuthState, tickets: readonly Ticket[], id: string, now: number) {
  const userId = activeUser(auth, now);
  if (!userId) return sessionError;
  const ticket = getTicketByIdForUser(tickets, userId, id);
  if (!ticket) return ticketError;
  if (ticket.status === "closed") return { ok: true as const, ticket };
  return { ok: true as const, ticket: {
    ...ticket, status: "closed" as const, updatedAt: now, closedAt: now,
    messages: [...ticket.messages, ticketMessage(id, "system", "درخواست آزمایشی بسته شد.", now)],
  } };
}
