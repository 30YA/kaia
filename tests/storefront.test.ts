import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { isMoney } from "../features/cart/model";
import { getCollections } from "../features/collections/service";
import { getProducts } from "../features/products/service";
import { normalizePersian, searchProducts } from "../features/search/search";
import { formatNumber, formatPrice } from "../lib/format";
import { resolveSiteIndexing } from "../config/site-metadata";

const products = getProducts();

test("catalog fixtures have unique keys and SKUs, valid stock and prices, and local images", () => {
  const collections = new Set(getCollections().map(({ id }) => id));
  const variants = products.flatMap((product) => product.variants);
  for (const keys of [
    products.map(({ id }) => id),
    products.map(({ slug }) => slug),
    variants.map(({ id }) => id),
    variants.map(({ sku }) => sku),
  ]) assert.equal(new Set(keys).size, keys.length);

  for (const product of products) {
    assert.ok(product.collectionIds.every((id) => collections.has(id)), product.id);
    for (const { src, alt } of [product.image, ...Object.values(product.gallery ?? {}).flat()]) {
      assert.match(alt, /[\u0600-\u06ff]/u);
      assert.ok(src.startsWith("/images/") && existsSync(join(process.cwd(), "public", src)), src);
    }
    for (const variant of product.variants) {
      assert.ok(product.colors.includes(variant.color) && product.sizes.includes(variant.size), variant.id);
      assert.ok(Number.isSafeInteger(variant.stock) && variant.stock >= 0, variant.id);
    }
    for (const price of [product, ...product.variants.flatMap(({ price }) => price ?? [])]) {
      assert.ok(isMoney(price.priceToman), product.id);
      if (price.compareAtPriceToman !== undefined) assert.ok(isMoney(price.compareAtPriceToman) && price.compareAtPriceToman > price.priceToman, product.id);
    }
  }
});

test("indexing requires an explicit opt-in and a valid site origin", () => {
  assert.deepEqual(resolveSiteIndexing("https://example.test/", "true"), { url: "https://example.test", index: true });
  assert.deepEqual(resolveSiteIndexing("https://example.test", undefined), { url: "https://example.test", index: false });
  for (const url of [undefined, "invalid", "file:///tmp", "https://example.test/store", "https://user@example.test"]) {
    assert.deepEqual(resolveSiteIndexing(url, "true"), { url: undefined, index: false });
  }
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
