import assert from "node:assert/strict";
import { test } from "node:test";
import { getProducts } from "../features/products/service";
import { normalizePersian, searchProducts } from "../features/search/search";
import { formatNumber, formatPrice } from "../lib/format";

const products = getProducts();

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
