import assert from "node:assert/strict";
import { test } from "node:test";
import { cartTotals, changeQuantity, resolveCart, type CartItem } from "../features/cart/model";
import { getProducts } from "../features/products/service";
import { normalizePersian, searchProducts } from "../features/search/search";
import { formatNumber, formatPrice } from "../lib/format";

const products = getProducts();

test("keeps product variants separate and does not add beyond their stock", () => {
  const product = products[0];
  const [first, second] = product.variants;
  const item: CartItem = { productId: product.id, variantId: first.id, quantity: 0 };
  const full = changeQuantity([], item, first.stock, first.stock);
  assert.equal(full.added, true);
  assert.equal(changeQuantity(full.items, item, 1, first.stock).added, false);
  const two = changeQuantity(full.items, { ...item, variantId: second.id }, 1, second.stock);
  assert.equal(two.items.length, 2);
  assert.deepEqual(cartTotals(resolveCart(two.items, products)), { count: first.stock + 1, totalToman: product.priceToman * (first.stock + 1) });
  const reduced = changeQuantity(two.items, item, -first.stock, first.stock);
  assert.deepEqual(reduced.items.map(({ variantId }) => variantId), [second.id]);
});

test("resolves stored ids against current inventory and prices", () => {
  const product = products[0];
  const [first] = product.variants;
  const items = resolveCart([
    { productId: product.id, variantId: first.id, quantity: first.stock + 5 },
    { productId: product.id, variantId: "retired-variant", quantity: 1 },
  ], products);
  assert.equal(items.length, 1);
  assert.equal(items[0].quantity, first.stock);
  const stale = { ...items[0], quantity: first.stock + 5 };
  assert.equal(changeQuantity([stale], stale, -1, first.stock).items[0].quantity, first.stock - 1);
});

test("formats prices and counts in Persian using toman", () => {
  assert.equal(formatPrice(1_590_000), "۱٬۵۹۰٬۰۰۰ تومان");
  assert.equal(formatNumber(12), "۱۲");
});

test("finds Persian product names and categories using Arabic letters and irregular spacing", () => {
  assert.equal(normalizePersian("  كُوه ي"), "کوهی");
  assert.ok(searchProducts(products, "تي شرت   كوهستان").some(({ id }) => id === "mountain"));
  assert.equal(searchProducts(products, " هودي ").length, 4);
  assert.deepEqual(searchProducts(products, "بی‌نتیجه"), []);
});
