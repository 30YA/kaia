import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeDigits } from "../lib/phone";
import { sanitizeCart, settleOrderCart } from "../features/cart/model";
import { getCheckoutProducts } from "../features/checkout/catalog";
import { checkoutQuote, emptyShippingForm, normalizeShippingForm, updateShippingField, validateShipping } from "../features/checkout/model";
import { createOrderSnapshot, reviewedCheckout } from "../features/checkout/submission";
import { isMockOrder } from "../features/orders/model";
import { orderStorageKey, readPayments, type CheckoutStorage } from "../features/orders/repository";
import { mockPaymentMethod } from "../features/payments/model";
import { cancelPayment, completeMockPayment, getPaymentResult, initiatePayment } from "../features/payments/service";
import { evaluatePromotion } from "../features/promotions/coupons";
import { availableShipping, shippingCharge, shippingMethods } from "../features/shipping/service";

const products = getCheckoutProducts();
const forest = { productId: "forest", variantId: "forest-olive-L", quantity: 1 };
const alpine = { productId: "alpine", variantId: "alpine-bone-M", quantity: 1 };
const validForm = {
  ...emptyShippingForm, firstName: " نمونه ", lastName: " آزمایشی ", phoneNumber: "۰۹١۲۳۴۵۶۷۸۹", email: "example@example.test",
  provinceId: "tehran", cityId: "tehran", addressLine: "خیابان نمونه، کوچه آزمایشی",
  postalCode: "١٢۳۴۵۶۷۸۹۰", buildingNumber: "۰۰۷", shippingMethodId: "standard",
};
const session = "aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa";
const fixtureCart = { items: [forest, alpine], couponCode: "KAIA200" };

function mockStorage() {
  const values = new Map<string, string>();
  let blocked = false;
  const storage: CheckoutStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem(key, value) {
      if (blocked) throw new Error("Quota exceeded");
      values.set(key, value);
    },
  };
  return { storage, block: () => { blocked = true; } };
}

function fixtureOrder() {
  const quote = reviewedCheckout(fixtureCart, products, validForm, mockPaymentMethod.id);
  assert.ok(quote);
  return { quote, order: createOrderSnapshot(quote) };
}

test("normalizes Persian and Arabic numerals and validates the Iranian contact and address formats", () => {
  assert.equal(normalizeDigits("۰۱۲۳۴۵۶۷۸۹/٠١٢٣٤٥٦٧٨٩"), "0123456789/0123456789");
  const normalized = normalizeShippingForm(validForm);
  assert.equal(normalized.phoneNumber, "09123456789");
  assert.equal(normalized.postalCode, "1234567890");
  assert.equal(normalized.buildingNumber, "007");
  assert.equal(normalized.firstName, "نمونه");
  assert.deepEqual(validateShipping(validForm), {});
  const errors = validateShipping({
    ...validForm, phoneNumber: "08123456789", postalCode: "123", firstName: " ", lastName: " ",
    email: "bad-email", addressLine: "  ", buildingNumber: "", provinceId: "absent", cityId: "tehran",
  });
  for (const field of ["firstName", "lastName", "email", "addressLine", "buildingNumber", "cityId", "phoneNumber", "postalCode", "shippingMethodId"] as const) {
    assert.ok(errors[field], field);
  }
  assert.deepEqual(validateShipping({ ...validForm, email: "" }), {});
});

test("clears dependent choices and restricts special shipping to the city of Tehran", () => {
  const previous = { ...validForm, shippingMethodId: "tehran-special" };
  const provinceChanged = updateShippingField(previous, "provinceId", "alborz");
  assert.equal(provinceChanged.cityId, "");
  assert.equal(provinceChanged.shippingMethodId, "");
  assert.equal(updateShippingField(previous, "cityId", "rey").shippingMethodId, "");
  assert.deepEqual(availableShipping("alborz", "tehran"), []);
  assert.deepEqual(availableShipping("alborz", "karaj").map(({ id }) => id), ["standard", "express"]);
  assert.equal(availableShipping("tehran", "tehran").length, 3);
});

test("adds shipping once to the shared net merchandise total and applies free shipping only to eligible methods", () => {
  assert.equal(shippingCharge(shippingMethods[0], 1_999_999), 59_000);
  assert.equal(shippingCharge(shippingMethods[0], 2_000_000), 0);
  assert.equal(shippingCharge(shippingMethods[1], 2_000_000), 99_000);
  assert.equal(shippingCharge(shippingMethods[2], 2_000_000), 149_000);
  const pending = checkoutQuote([forest, alpine], products, null, { ...validForm, shippingMethodId: "" }).summary;
  assert.equal(pending.shippingCost, null);
  const standard = checkoutQuote([forest, alpine], products, "KAIA200", validForm).summary;
  assert.equal(standard.compareAtSubtotal, 3_280_000);
  assert.equal(standard.productDiscount, 200_000);
  assert.equal(standard.couponDiscount, 200_000);
  assert.equal(standard.estimatedTotal, 2_880_000);
  const express = checkoutQuote([forest, alpine], products, "KAIA200", { ...validForm, shippingMethodId: "express" }).summary;
  assert.equal(express.estimatedTotal, 2_979_000);
  const underMinimumAfterCoupon = checkoutQuote([forest, { productId: "moonrise", variantId: "moonrise-black-S", quantity: 1 }], products, "KAIA10", validForm).summary;
  assert.equal(underMinimumAfterCoupon.estimatedTotal, 2_142_000);
  const discountedBelowFree = checkoutQuote([alpine, { productId: "horizon", variantId: "horizon-olive-S", quantity: 1 }], products, "KAIA10", validForm).summary;
  assert.equal(discountedBelowFree.shippingCost, 0);
  const belowFreeWithFixed = checkoutQuote([alpine, { productId: "horizon", variantId: "horizon-olive-S", quantity: 1 }], products, "KAIA200", validForm).summary;
  assert.equal(belowFreeWithFixed.shippingCost, 0);
  const nearThreshold = [forest, { productId: "moonrise", variantId: "moonrise-black-S", quantity: 1 }];
  assert.notEqual(checkoutQuote(nearThreshold, products, null, validForm).fingerprint,
    checkoutQuote(nearThreshold, products, "KAIA10", validForm).fingerprint);
  const cheaperCatalog = products.map((product) => product.id === "moonrise" ? { ...product, priceToman: 510_000 } : product);
  assert.equal(checkoutQuote(nearThreshold, cheaperCatalog, null, validForm).summary.shippingCost, 0);
  assert.equal(checkoutQuote(nearThreshold, cheaperCatalog, "KAIA200", validForm).summary.shippingCost, 59_000);
});

test("a scoped promotion applies only to valid lines in both allowed sets", () => {
  const promotion = { kind: "percent", value: 10, productIds: ["forest", "mountain"], categoryIds: ["hoodies"] } as const;
  const quote = checkoutQuote([forest, alpine, { productId: "mountain", variantId: "mountain-bone-L", quantity: 1 }], products, null, validForm);
  assert.deepEqual(evaluatePromotion(promotion, quote.summary.subtotal, Date.now(), quote.lines), { status: "active", amount: 159_000 });
});

test("blocks empty, stale and oversold carts and invalid coupons before submitting an order", () => {
  for (const items of [[], [{ ...forest, variantId: "retired" }], [{ ...forest, quantity: 500 }], [{ ...forest, variantId: "forest-black-XL" }]]) {
    assert.equal(reviewedCheckout({ items, couponCode: null }, products, validForm, mockPaymentMethod.id), undefined);
  }
  assert.equal(reviewedCheckout({ items: [forest], couponCode: "KAIA200" }, products, validForm, mockPaymentMethod.id), undefined);
  assert.equal(reviewedCheckout(fixtureCart, products, validForm, ""), undefined);
});

test("creates a valid immutable order snapshot with no recipient information", () => {
  const { order } = fixtureOrder();
  assert.ok(isMockOrder(order));
  assert.equal(order.items[0].unitPrice, 1_590_000);
  const editedCatalog = products.map((product) => ({ ...product, priceToman: 1 }));
  assert.notEqual(checkoutQuote([forest, alpine], editedCatalog, null, validForm).summary.subtotal, order.pricing.subtotal);
  assert.equal(order.pricing.finalTotal, 2_880_000);
  assert.doesNotMatch(JSON.stringify(order), /example@example\.test|09123456789|خیابان نمونه|1234567890/);
});

test("initiation, failure, cancellation, retry and success are deterministic and idempotent", () => {
  const { storage } = mockStorage();
  const { quote } = fixtureOrder();
  const fingerprint = quote.fingerprint;
  const amount = quote.summary.estimatedTotal;
  const failed = initiatePayment(storage, session, fingerprint, amount);
  assert.equal(initiatePayment(storage, session, fingerprint, amount).id, failed.id);
  assert.equal(getPaymentResult(storage, failed.id), undefined);
  assert.equal(completeMockPayment(storage, failed.id, session, "failed")?.attempt.status, "failed");
  const cancelled = initiatePayment(storage, session, fingerprint, amount);
  assert.notEqual(cancelled.id, failed.id);
  assert.equal(cancelPayment(storage, cancelled.id, session)?.attempt.status, "cancelled");
  assert.deepEqual(fixtureCart.items, [forest, alpine]);
  const paid = initiatePayment(storage, session, fingerprint, amount);
  const order = createOrderSnapshot(quote);
  assert.equal(completeMockPayment(storage, paid.id, session, "success", { fingerprint: "changed", order }), undefined);
  const success = completeMockPayment(storage, paid.id, session, "success", { fingerprint, order });
  assert.equal(success?.order?.id, order.id);
  assert.equal(initiatePayment(storage, session, fingerprint, amount).id, paid.id);
  assert.equal(completeMockPayment(storage, paid.id, session, "success", { fingerprint, order: fixtureOrder().order })?.order?.id, order.id);
  assert.equal(getPaymentResult(storage, paid.id)?.order?.id, order.id);
  assert.equal(readPayments(storage).filter(({ order }) => order).length, 1);
});

test("failed storage writes leave the payment pending and invalid stored results cannot confirm an order", () => {
  const { storage, block } = mockStorage();
  const { order, quote } = fixtureOrder();
  const attempt = initiatePayment(storage, session, quote.fingerprint, order.pricing.finalTotal);
  assert.equal(getPaymentResult(storage, "success"), undefined);
  block();
  assert.throws(() => completeMockPayment(storage, attempt.id, session, "success", { fingerprint: quote.fingerprint, order }), /Quota exceeded/);
  assert.equal(getPaymentResult(storage, attempt.id), undefined);
  const corrupt = mockStorage().storage;
  corrupt.setItem(orderStorageKey, JSON.stringify({ version: 1, records: [{ attempt: { ...attempt, status: "success" } }] }));
  assert.throws(() => getPaymentResult(corrupt, attempt.id), /Invalid checkout storage/);
  corrupt.setItem(orderStorageKey, "{broken");
  assert.throws(() => readPayments(corrupt), SyntaxError);
});

test("receipt reconciliation removes purchased quantities once and preserves later items and the applicable coupon", () => {
  const { order } = fixtureOrder();
  const saved = sanitizeCart({
    items: [{ ...forest, quantity: 3 }, alpine, { ...forest, variantId: "forest-black-L" }],
    couponCode: "KAIA200",
  });
  const result = settleOrderCart(saved, order);
  assert.deepEqual(result.items.map(({ variantId, quantity }) => [variantId, quantity]), [["forest-olive-L", 2], ["forest-black-L", 1]]);
  assert.equal(result.couponCode, "KAIA200");
  assert.equal(settleOrderCart(result, order), result);
  const cleared = settleOrderCart(sanitizeCart(fixtureCart), order);
  assert.equal(cleared.items.length, 0);
  assert.equal(cleared.couponCode, null);
});
