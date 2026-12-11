import assert from "node:assert/strict";
import { test } from "node:test";
import { freeShippingMinimumToman } from "../config/commerce";
import { cartItemKey, replaceVariant, sanitizeCart, setProductQuantity, totalQuantity, updateProductQuantity, type CartItem } from "../features/cart/model";
import { isCheckoutReady, resolveCart, summarizeCart } from "../features/cart/pricing";
import { evaluateCoupon } from "../features/promotions/coupons";
import { getProducts } from "../features/products/service";
import { decodeCartStorage } from "../features/cart/persistence";

const [baseProduct] = getProducts();
const [baseVariant, secondVariant] = baseProduct.variants;
const first = { ...baseVariant, stock: 5, price: { priceToman: 1_000_000, compareAtPriceToman: 1_250_000 } };
const second = { ...secondVariant, stock: 3, price: { priceToman: 1_150_000 } };
const product = { ...baseProduct, variants: [first, second] };
const item = (quantity: number, variantId = first.id): CartItem => ({ productId: product.id, variantId, quantity });
const key = cartItemKey(item(1));
const summary = (items: CartItem[], coupon: string | null = null) => summarizeCart(resolveCart(items, [product]), coupon);

test("decodes legacy and current carts consistently and recovers from malformed storage", () => {
  for (const version of [undefined, 0, 1, 2]) {
    const raw = JSON.stringify({ version, state: { items: [item(1), item(2)], couponCode: "kaia10", settledOrderIds: ["prior"] } });
    assert.deepEqual(decodeCartStorage(raw), { version: 2, state: { items: [item(3)], couponCode: "KAIA10", settledOrderIds: ["prior"] } });
  }
  for (const raw of [null, "null", "{", "{}", '{"version":99,"state":{}}']) assert.equal(decodeCartStorage(raw), null);
});

test("prices each line at its current variant price and counts the product discount once", () => {
  const lines = resolveCart([item(2), item(1, second.id)], [product]);
  assert.equal(lines[0].lineTotal, 2_000_000);
  const totals = summarizeCart(lines, "KAIA10");
  assert.equal(totals.itemCount, 3);
  assert.equal(totals.uniqueItemCount, 2);
  assert.equal(totals.subtotal, 3_150_000);
  assert.equal(totals.compareAtSubtotal, 3_650_000);
  assert.equal(totals.productDiscount, 500_000);
  assert.equal(totals.couponDiscount, 315_000);
  assert.equal(totals.totalDiscount, 815_000);
  assert.equal(totals.estimatedTotal, 2_835_000);
});

test("validates normalized mock codes, expiration, minimum, rounding and maximum", () => {
  assert.deepEqual(evaluateCoupon(" kaia10 ", 10_019), { status: "active", amount: 1_001 });
  assert.deepEqual(evaluateCoupon("KAIA10", 6_000_000), { status: "active", amount: 500_000 });
  assert.deepEqual(evaluateCoupon("KAIA200", 2_000_000), { status: "active", amount: 200_000 });
  assert.equal(evaluateCoupon("KAIA200", 1_999_999).status, "minimum");
  assert.equal(evaluateCoupon("no-code", 2_000_000).status, "invalid");
  assert.equal(evaluateCoupon("INACTIVE", 2_000_000).status, "invalid");
  assert.equal(evaluateCoupon("EXPIRED", 2_000_000).status, "expired");
  assert.equal(evaluateCoupon("KAIA10", 0).amount, 0);
});

test("reevaluates coupon eligibility and free shipping against current qualifying merchandise", () => {
  const exact = summary([item(2)]);
  assert.equal(exact.shippingCost, 0);
  assert.equal(exact.shippingProgress, freeShippingMinimumToman);
  assert.equal(exact.shippingRemaining, 0);

  const discounted = summary([item(2)], "KAIA200");
  assert.equal(discounted.shippingCost, null);
  assert.equal(discounted.shippingProgress, 1_800_000);
  assert.equal(discounted.shippingRemaining, 200_000);
  assert.equal(discounted.estimatedTotal, 1_800_000);

  const reduced = summary([item(1)], "KAIA200");
  assert.equal(reduced.coupon.status, "minimum");
  assert.equal(reduced.estimatedTotal, 1_000_000);
  assert.equal(isCheckoutReady(reduced), true);
  assert.equal(isCheckoutReady(summary([])), false);
});

test("keeps stale and removed lines visible without treating them as purchasable", () => {
  const soldOut = { ...product, variants: [first, { ...second, stock: 0 }] };
  const lines = resolveCart([item(6), item(1, "retired"), item(1, second.id), { ...item(1), productId: "removed" }], [soldOut]);
  assert.deepEqual(lines.map(({ issue }) => issue), ["quantity", "variant", "stock", "product"]);
  assert.equal(lines[0].item.quantity, 6);
  const totals = summarizeCart(lines, "KAIA10");
  assert.equal(totals.itemCount, 9);
  assert.equal(totals.invalidCount, 4);
  assert.equal(totals.estimatedTotal, 0);
  assert.equal(isCheckoutReady(totals), false);
  assert.equal(isCheckoutReady(summary([item(1)])), true);
});

test("uses live prices, detects stale prices or discounts, and rejects invalid monetary data", () => {
  const observed = { ...item(2), observedPrice: { priceToman: 900_000, compareAtPriceToman: 1_250_000 } };
  const [line] = resolveCart([observed], [product]);
  assert.equal(line.priceChanged, true);
  assert.equal(line.lineTotal, 2_000_000);
  assert.equal(resolveCart([{ ...item(1), observedPrice: { priceToman: 1_000_000 } }], [product])[0].priceChanged, true);
  const malformed = { ...product, variants: [{ ...first, price: { priceToman: -1 } }] };
  const invalid = summarizeCart(resolveCart([item(1)], [malformed]), null);
  assert.equal(invalid.invalidCount, 1);
  assert.equal(invalid.estimatedTotal, 0);
  const huge = { ...product, variants: [{ ...first, price: { priceToman: Number.MAX_SAFE_INTEGER } }, second] };
  const unsafe = summarizeCart(resolveCart([item(1), item(1, second.id)], [huge]), null);
  assert.equal(unsafe.priceValid, false);
  assert.equal(isCheckoutReady(unsafe), false);
});

test("rejects fractional and invalid quantities and allows an explicit inventory correction", () => {
  const initial = [item(5)];
  assert.equal(updateProductQuantity(initial, product, first.id, 1).items, initial);
  assert.equal(updateProductQuantity(initial, product, second.id, 1).items.length, 2);
  for (const quantity of [0, -1, 0.5, 6, NaN]) {
    assert.equal(setProductQuantity(initial, key, product, quantity), initial);
  }
  assert.equal(setProductQuantity([item(6)], key, product, 5)[0].quantity, 5);
});

test("switches variant and merges quantities atomically within destination stock", () => {
  const switched = replaceVariant([item(2)], key, product, second.id);
  assert.equal(switched[0].variantId, second.id);
  assert.equal(switched[0].observedPrice?.priceToman, 1_150_000);
  const merged = replaceVariant([item(2), item(1, second.id)], key, product, second.id);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].quantity, 3);
  const overflowing = [item(2), item(2, second.id)];
  assert.equal(replaceVariant(overflowing, key, product, second.id), overflowing);
  assert.equal(replaceVariant(overflowing, key, product, "missing"), overflowing);
});

test("preserves old IDs, repairs duplicate persistence rows and ignores malformed data", () => {
  assert.deepEqual(sanitizeCart(null), { items: [], couponCode: null, settledOrderIds: [] });
  const result = sanitizeCart({
    items: [item(1), item(2), item(10, "retired"), item(-1), item(0.5), null, { variantId: "broken" }, { ...item(1, second.id), observedPrice: { priceToman: -500 } }],
    couponCode: " kaia10 ",
    subtotal: -100,
  });
  assert.equal(result.couponCode, "KAIA10");
  assert.deepEqual(result.items, [item(3), item(10, "retired"), item(1, second.id)]);
  assert.equal(totalQuantity(result.items), 14);
});
