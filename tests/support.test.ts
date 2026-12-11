import assert from "node:assert/strict";
import test from "node:test";
import { freeShippingMinimumToman } from "../config/commerce";
import { formatPrice } from "../lib/format";
import { normalizeDigits } from "../lib/phone";
import { demoAccounts, createSession, getCurrentSession } from "../features/auth/repository";
import { safeReturnUrl } from "../features/auth/redirect";
import { submitMockContact, type ContactInput } from "../features/contact/service";
import { faqHref, findFaq, parseFaqQuery, publishedFaq, searchFaq } from "../features/help-center/service";
import { defaultPreferences, getNotifications, readNotificationState } from "../features/notifications/service";
import { getOrdersByUserId } from "../features/orders/account-service";
import { privacySections, returnSections, termsSections } from "../features/policies/content";
import { sizeGuides } from "../features/products/detail/content";
import { categories, sizes } from "../features/products/options";
import { shippingCharge, shippingMethods } from "../features/shipping/service";
import { ticketStatuses, type TicketInput } from "../features/support/model";
import { addTicketMessage, closeTicket, createTicket, getTicketByIdForUser, getTicketsByUserId } from "../features/support/service";
import { clearSupportSession, useSupportSession } from "../features/support/store";

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
    removeItem: (key: string) => { values.delete(key); },
  };
}

const now = Date.parse("2026-12-11T12:00:00Z");
const storage = memoryStorage();
const first = createSession(storage, demoAccounts[0], [], now);
const second = createSession(memoryStorage(), demoAccounts[1], [demoAccounts[1].id], now);
const orders = getOrdersByUserId(storage, first.user.id);
const ticketId = "00000000-0000-4000-8000-000000000123";
const messageId = "00000000-0000-4000-8000-000000000456";
const input: TicketInput = { category: "order", orderId: orders[0].id, subject: "راهنمای سفارش", description: "این پیام نمونه است." };

test("FAQ filters published content and normalizes keywords, digits and invalid params", () => {
  assert.equal(normalizeDigits("۱۲٣"), "123");
  assert.deepEqual(parseFaqQuery({ q: ["ارسال", "سایز"], category: "__proto__" }), { q: "", category: undefined });
  assert.equal(parseFaqQuery({ q: "   سوال    درباره  هودی  " }).q, "سوال درباره هودی");
  assert.ok(searchFaq(parseFaqQuery({ category: "shipping" })).every(({ category }) => category === "shipping"));
  for (const q of ["انتخاب سايز", "انتخاب سایز", "كالا", "اندازه‌گیری"]) assert.ok(searchFaq({ q }).length > 0, q);
  assert.equal(searchFaq({ q: "۲۰۰۰۰۰۰" })[0]?.slug, "free-shipping");
  assert.equal(searchFaq({ q: "٢٠٠٠٠٠٠" })[0]?.slug, "free-shipping");
  assert.equal(searchFaq({ q: "zzinvalid" }).length, 0);
  const known = findFaq("choose-size");
  assert.ok(known);
  assert.deepEqual(publishedFaq([{ ...known, status: "draft" }]), []);
  assert.equal(findFaq("missing"), undefined);
  assert.equal(faqHref({ category: "shipping" }, "free-shipping"), "/faq?category=shipping#free-shipping");
});

test("help references, anchors, shared shipping rates and sizing match the catalog", () => {
  const entries = publishedFaq();
  assert.ok(entries.length >= 18 && entries.length <= 24);
  assert.equal(new Set(entries.map(({ slug }) => slug)).size, entries.length);
  const paths = new Set(["/account/addresses", "/account/orders", "/account/settings", "/account/support/new", "/account/wishlist", "/auth", "/cart", "/checkout", "/contact", "/faq", "/products", "/returns", "/shipping", "/size-guide", "/support"]);
  for (const item of entries) assert.match(item.slug, /^[a-z]+(?:-[a-z]+)*$/);
  for (const { href } of [...entries, ...privacySections, ...returnSections, ...termsSections].flatMap(({ links }) => links ?? [])) {
    const url = new URL(href, "https://example.test");
    assert.ok(paths.has(url.pathname), href);
    if (url.pathname === "/faq" && url.hash) assert.ok(findFaq(url.hash.slice(1)), href);
  }
  assert.ok(findFaq("free-shipping")?.answer.includes(formatPrice(freeShippingMinimumToman)));
  for (const method of shippingMethods) {
    assert.equal(shippingCharge(method, freeShippingMinimumToman - 1), method.cost);
    assert.equal(shippingCharge(method, freeShippingMinimumToman), method.supportsFreeShipping ? 0 : method.cost);
    assert.ok(findFaq("shipping-methods")?.answer.includes(method.title));
  }
  assert.deepEqual(Object.keys(sizeGuides), Object.keys(categories));
  for (const guide of Object.values(sizeGuides)) assert.deepEqual(guide.measurements.map(({ size }) => size), sizes);
});

test("contact submission validates sample data and discards the original input", () => {
  const sample: ContactInput = { name: "نمونه", channel: "۰۹۰۰۰۰۰۰۰۰۱", order: "KA-۰۰۰۰۰۰۰۰۷۱۰۴", topic: "order", message: "این متن آزمایشی است." };
  assert.deepEqual(submitMockContact(sample), { ok: true });
  assert.deepEqual(submitMockContact({ ...sample, channel: "demo@example.test", order: "" }), { ok: true });
  const result = submitMockContact({ name: " ", channel: "bad", order: "xyz", topic: "constructor", message: " " });
  assert.equal(result.ok, false);
  if (!result.ok) assert.deepEqual(Object.keys(result.errors), ["name", "channel", "topic", "order", "message"]);
});

test("tickets validate session and order ownership and deduplicate creation", () => {
  const created = createTicket(first, [], orders, input, ticketId, now);
  assert.ok(created.ok);
  assert.equal(created.ticket.status, "open");
  assert.equal(created.ticket.relatedOrderId, orders[0].id);
  assert.equal(created.ticket.messages[0].ticketId, ticketId);
  assert.equal(getTicketByIdForUser([created.ticket], first.user.id, ticketId), created.ticket);
  assert.equal(getTicketByIdForUser([created.ticket], second.user.id, ticketId), undefined);
  assert.equal(getTicketByIdForUser([created.ticket], first.user.id, "bad"), undefined);
  assert.equal(getTicketsByUserId([created.ticket], second.user.id).length, 0);
  assert.equal(createTicket(second, [], orders, input, ticketId, now).ok, false);
  const [sample] = getTicketsByUserId([], first.user.id);
  assert.equal(createTicket(first, [], orders, input, sample.id, now).ok, false);
  assert.equal(createTicket(first, [created.ticket], orders, input, ticketId, now + 1).ok, true);
  assert.equal(createTicket(first, [], orders, { ...input, orderId: "" }, ticketId, now).ok, false);
  assert.equal(createTicket(first, [], orders, input, ticketId, first.session.expiresAt).ok, false);
  storage.setItem("kaia-auth", "{ corrupt");
  assert.equal(createTicket(getCurrentSession(storage, now), [], orders, input, ticketId, now).ok, false);
});

test("replies validate ownership and content; closing is final and leaves order data unchanged", () => {
  const before = JSON.stringify(orders);
  const created = createTicket(first, [], orders, input, ticketId, now);
  assert.ok(created.ok);
  assert.equal(addTicketMessage(first, [created.ticket], ticketId, "  ", messageId, now + 1).ok, false);
  assert.equal(addTicketMessage(second, [created.ticket], ticketId, "نمونه", messageId, now + 1).ok, false);
  assert.equal(closeTicket(second, [created.ticket], ticketId, now + 1).ok, false);
  const replied = addTicketMessage(first, [created.ticket], ticketId, "<script>نمونه</script>", messageId, now + 1);
  assert.ok(replied.ok);
  assert.equal(replied.ticket.status, "awaitingSupport");
  assert.equal(replied.ticket.messages[1].content, "<script>نمونه</script>");
  assert.deepEqual(addTicketMessage(first, [replied.ticket], ticketId, "نمونه", messageId, now + 2), replied);
  const closed = closeTicket(first, [replied.ticket], ticketId, now + 2);
  assert.ok(closed.ok);
  assert.equal(ticketStatuses[closed.ticket.status], "بسته‌شده");
  assert.equal(closed.ticket.closedAt, now + 2);
  assert.equal(closed.ticket.messages.at(-1)?.sender, "system");
  assert.deepEqual(closeTicket(first, [closed.ticket], ticketId, now + 3), closed);
  assert.equal(addTicketMessage(first, [closed.ticket], ticketId, "نمونه", messageId, now + 3).ok, false);
  assert.equal(JSON.stringify(orders), before);
});

test("support announcements are owned, deduplicated and omit ticket text", () => {
  const created = createTicket(first, [], orders, input, ticketId, now);
  assert.ok(created.ok);
  const closed = closeTicket(first, [created.ticket], ticketId, now + 2);
  assert.ok(closed.ok);
  const tickets = getTicketsByUserId([closed.ticket], first.user.id);
  const rows = getNotifications(first.user.id, [], defaultPreferences, {}, [...tickets, ...tickets]).filter(({ type }) => type === "support");
  assert.equal(rows.filter(({ relatedTicketId }) => relatedTicketId === ticketId).length, 2);
  assert.equal(rows.length, new Set(rows.map(({ id }) => id)).size);
  assert.ok(rows.some(({ title }) => title === "پاسخ نمونهٔ پشتیبانی"));
  assert.ok(!JSON.stringify(rows).includes(input.description));
  assert.equal(getNotifications(second.user.id, [], defaultPreferences, {}, tickets).some(({ type }) => type === "support"), false);
  assert.equal(readNotificationState("{bad").preferences.support, true);
});

test("safe return targets retain only valid support parameters and logout clears memory", () => {
  assert.equal(safeReturnUrl(`/account/support/new?orderId=${orders[0].id}&category=returns&secret=demo`), `/account/support/new?orderId=${orders[0].id}&category=returns`);
  assert.equal(safeReturnUrl(`/account/support/${ticketId}?q=demo`), `/account/support/${ticketId}`);
  assert.equal(safeReturnUrl("/account/support/../../auth"), "/account");
  useSupportSession.setState({ data: { sessionId: first.session.sessionId, tickets: getTicketsByUserId([], first.user.id) } });
  clearSupportSession(first.session.sessionId);
  assert.ok(useSupportSession.getState().data);
  clearSupportSession();
  assert.equal(useSupportSession.getState().data, undefined);
});
