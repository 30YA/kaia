import test from "node:test";
import assert from "node:assert/strict";
import { getAddresses, prefillAddress, removeAddress, saveAddress, setDefaultAddress, validateAddress } from "../features/addresses/service";
import { safeReturnUrl } from "../features/auth/redirect";
import { demoAccounts } from "../features/auth/repository";
import { emptyShippingForm } from "../features/checkout/model";
import { createOrderSnapshot, reviewedCheckout } from "../features/checkout/submission";
import { defaultPreferences, getNotifications, getUnreadCount, markNotificationsRead, readNotificationState } from "../features/notifications/service";
import { filterOrders, getOrderByIdForUser, getOrdersByUserId, orderLabels, trackingTimeline } from "../features/orders/account-service";
import { planReorder } from "../features/orders/buy-again";
import { orderStorageKey } from "../features/orders/repository";
import { completeMockPayment, initiatePayment } from "../features/payments/service";
import { mockPaymentMethod } from "../features/payments/model";
import { getProductsByIds } from "../features/products/service";
import { normalizeDisplayName } from "../features/profile/service";
import { getReviewableProducts, saveReview } from "../features/reviews/service";

const [first, second] = demoAccounts;
const emptyStorage = { getItem: () => null, setItem: () => {} };
const sampleOrders = getOrdersByUserId(emptyStorage, first.id);

test("returns only owned orders, newest first, with status filters and generic missing results", () => {
  assert.equal(getOrdersByUserId(emptyStorage, second.id).length, 0);
  assert.equal(sampleOrders.length, 5);
  assert.deepEqual(sampleOrders.map((order) => order.status), ["processing", "readyToShip", "shipped", "delivered", "cancelled"]);
  assert.equal(filterOrders(sampleOrders, "active").length, 3);
  assert.equal(filterOrders(sampleOrders, "delivered").length, 1);
  assert.equal(filterOrders(sampleOrders, "cancelled").length, 1);
  assert.equal(getOrderByIdForUser(sampleOrders, second.id, sampleOrders[0].id), undefined);
  assert.equal(getOrderByIdForUser(sampleOrders, first.id, "invalid"), undefined);
  assert.equal(getOrderByIdForUser(sampleOrders, first.id, sampleOrders[0].id), sampleOrders[0]);
});

test("shows recorded timeline events and terminates the timeline at cancellation", () => {
  assert.equal(orderLabels.shipped, "در حال ارسال");
  const timeline = trackingTimeline(sampleOrders[0]);
  assert.deepEqual(timeline.map(({ state }) => state), ["completed", "current", "future", "future", "future"]);
  assert.equal(timeline[2].at, undefined);
  const cancelled = trackingTimeline(sampleOrders[4]);
  assert.deepEqual(cancelled.map(({ status, state }) => [status, state]), [["pending", "completed"], ["cancelled", "current"]]);
});

test("reorders in-stock exact variants at catalog prices and skips unavailable items", () => {
  const historical = sampleOrders[3].items;
  const before = structuredClone(historical);
  const catalog = getProductsByIds(historical.map(({ productId }) => productId));
  const result = planReorder(historical, catalog, []);
  assert.equal(result.lines[0].available, true);
  assert.equal(result.lines[0].price, catalog[0].priceToman);
  assert.notEqual(result.lines[0].price, historical[0].unitPrice);
  assert.equal(result.lines[1].available, false);
  assert.deepEqual(result.items.map(({ variantId }) => variantId), [historical[0].variantId]);
  assert.deepEqual(historical, before);
});

test("persists new order ownership without assigning earlier guest purchases or storing shipping fields", () => {
  const data = new Map<string, string>();
  const storage = { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => data.set(key, value) };
  const [product] = getProductsByIds(["orbit"]);
  const quote = reviewedCheckout({ items: [{ productId: product.id, variantId: product.variants[0].id, quantity: 1 }], couponCode: null },
    [{ ...product, variantImages: {} }], { ...emptyShippingForm, ...prefillAddress(emptyShippingForm, getAddresses(first.id)[0]), phoneNumber: first.phone, shippingMethodId: "standard" }, mockPaymentMethod.id);
  assert.ok(quote);
  for (const owner of [undefined, second.id]) {
    const attempt = initiatePayment(storage, crypto.randomUUID(), quote.fingerprint, quote.summary.estimatedTotal);
    const order = createOrderSnapshot(quote, owner);
    assert.ok(completeMockPayment(storage, attempt.id, attempt.sessionId, "success", { fingerprint: quote.fingerprint, order })?.order);
  }
  assert.equal(getOrdersByUserId(storage, first.id).length, 5);
  assert.equal(getOrdersByUserId(storage, second.id).length, 1);
  assert.equal(getOrdersByUserId(storage, second.id)[0].userId, second.id);
  assert.doesNotMatch(storage.getItem(orderStorageKey) ?? "", /خیابان|09000000001|postalCode|addressLine/);
  storage.setItem(orderStorageKey, "{malformed");
  assert.throws(() => getOrdersByUserId(storage, first.id));
});

test("validates and isolates addresses, keeps one default, and clears ineligible checkout shipping", () => {
  const [sample] = getAddresses(first.id);
  assert.deepEqual(getAddresses(second.id), []);
  const draft = { ...sample, label: "محل کار", provinceId: "alborz", cityId: "karaj", addressLine: "خیابان ساختگی" };
  assert.ok(validateAddress({ ...draft, cityId: "tehran" }).cityId);
  const addresses = saveAddress([sample], first.id, draft, true);
  assert.ok(addresses);
  const added = addresses.find(({ label }) => label === draft.label);
  assert.ok(added);
  assert.equal(added.isDefault, true);
  assert.deepEqual(getAddresses(second.id, addresses), []);
  assert.equal(setDefaultAddress(addresses, first.id, sample.id).filter(({ isDefault }) => isDefault).length, 1);
  assert.equal(saveAddress(addresses, second.id, draft, false, added.id), undefined);
  const edited = saveAddress(addresses, first.id, { ...draft, label: "نشانی نمونه" }, false, added.id);
  assert.ok(edited);
  assert.equal(edited[1].label, "نشانی نمونه");
  assert.equal(removeAddress(edited, first.id, added.id)[0].isDefault, true);
  const filled = prefillAddress({ ...emptyShippingForm, shippingMethodId: "tehran-special", phoneNumber: "09000000001" }, added);
  assert.equal(filled.cityId, "karaj");
  assert.equal(filled.shippingMethodId, "");
  assert.equal(filled.phoneNumber, "09000000001");
});

test("limits reviews to one per delivered product and owner, and validates profile aliases", () => {
  assert.equal(normalizeDisplayName("  همراه   کوهستان "), "همراه کوهستان");
  assert.equal(normalizeDisplayName("09 <script>"), undefined);
  assert.equal(getReviewableProducts(sampleOrders, second.id).length, 0);
  const [product] = getReviewableProducts(sampleOrders, first.id);
  assert.equal(saveReview([], sampleOrders, first.id, "forest", 4, "نظر نمونه", false), undefined);
  assert.equal(saveReview([], sampleOrders, first.id, product.productId, 6, "نظر نمونه", false), undefined);
  const created = saveReview([], sampleOrders, first.id, product.productId, 4, "نظر نمونه", false);
  assert.ok(created);
  assert.equal(saveReview(created, sampleOrders, first.id, product.productId, 4, "نظر دوباره", false), undefined);
  assert.equal(saveReview(created, sampleOrders, first.id, product.productId, 5, "نظر ویرایش‌شده", true)?.[0].rating, 5);
});

test("deduplicates order notifications, keeps read timestamps and restores safe preferences on corrupt storage", () => {
  const rows = getNotifications(first.id, [...sampleOrders, ...sampleOrders], defaultPreferences, {});
  assert.equal(rows.length, new Set(rows.map(({ id }) => id)).size);
  assert.equal(getNotifications(second.id, sampleOrders, defaultPreferences, {}).length, 1);
  const one = markNotificationsRead({}, [rows[0]], 100);
  assert.equal(getUnreadCount(getNotifications(first.id, sampleOrders, defaultPreferences, one)), rows.length - 1);
  const all = markNotificationsRead(one, rows, 200);
  assert.equal(all[rows[0].id], 100);
  assert.equal(getUnreadCount(getNotifications(first.id, sampleOrders, defaultPreferences, all)), 0);
  assert.deepEqual(readNotificationState("{oops"), { preferences: defaultPreferences, receipts: {} });
  assert.equal(readNotificationState('{"version":1,"preferences":{"orders":false},"receipts":{"free text":10}}').preferences.orders, false);
});

test("allows account deep links and safe filters across authentication", () => {
  assert.equal(safeReturnUrl("/account/orders?status=cancelled"), "/account/orders?status=cancelled");
  assert.equal(safeReturnUrl(`/account/orders/${sampleOrders[0].id}#tracking`), `/account/orders/${sampleOrders[0].id}#tracking`);
  assert.equal(safeReturnUrl("/account/orders/../../evil"), "/account");
  assert.equal(safeReturnUrl("/account/addresses?secret=1"), "/account/addresses");
});
