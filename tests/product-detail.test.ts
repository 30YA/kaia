import assert from "node:assert/strict";
import { test } from "node:test";
import { updateProductQuantity } from "../features/cart/model";
import { resolveCart, summarizeCart } from "../features/cart/pricing";
import { discountPercent, variantPrice } from "../features/products/pricing";
import { getProductBySlug, getProductsByIds, getRelatedProducts } from "../features/products/service";
import { colorImages, defaultColor, findVariant, purchaseQuantity, remainingStock, sizeForColor } from "../features/products/selection";
import { recentLimit, recentProductIds, recordProductView } from "../features/recently-viewed/model";

const forest = getProductBySlug("forest")!;

test("resolves stable product slugs and distinct IDs in requested order", () => {
  assert.equal(forest.id, "forest");
  assert.equal(getProductBySlug("unknown"), undefined);
  assert.deepEqual(getProductsByIds(["wave", "unknown", "forest", "wave"]).map(({ id }) => id), ["wave", "forest"]);
});

test("resolves combinations and distinguishes absent from zero-stock variants", () => {
  assert.equal(defaultColor(forest), "olive");
  assert.equal(findVariant(forest, "black", "L")?.id, "forest-black-L");
  assert.equal(findVariant(forest, "charcoal", "L"), undefined);
  assert.equal(findVariant(forest, "black", "XL")?.stock, 0);
  assert.equal(sizeForColor(forest, "black", "XL"), undefined);
  assert.equal(sizeForColor(forest, "black", "L"), "L");
  assert.equal(sizeForColor(forest, "charcoal", "L"), undefined);
  assert.equal(findVariant(forest, "olive"), undefined);
});

test("uses variant prices in purchase and cart, base prices as fallback and valid discounts only", () => {
  const special = findVariant(forest, "black", "L")!;
  const base = findVariant(forest, "olive", "L");
  assert.equal(variantPrice(forest, special).priceToman, 1_690_000);
  assert.equal(variantPrice(forest, base).priceToman, forest.priceToman);
  assert.equal(discountPercent(getProductBySlug("alpine")!), 12);
  assert.equal(discountPercent(variantPrice(forest, special)), 0);
  const items = updateProductQuantity([], forest, special.id, 2).items;
  assert.equal(summarizeCart(resolveCart(items, [forest]), null).subtotal, 3_380_000);
});

test("bounds quantity by remaining stock and rejects unknown, sold-out and excessive additions", () => {
  const variant = findVariant(forest, "black", "L")!;
  assert.equal(remainingStock(variant, 1), variant.stock - 1);
  assert.equal(purchaseQuantity(100, 2), 2);
  assert.equal(purchaseQuantity(-1, 0), 1);
  const valid = updateProductQuantity([], forest, variant.id, 1);
  assert.equal(valid.added, true);
  assert.equal(updateProductQuantity(valid.items, forest, variant.id, variant.stock).added, false);
  assert.equal(updateProductQuantity([], forest, "forest-black-XL", 1).added, false);
  assert.equal(updateProductQuantity([], forest, "alpine-bone-L", 1).added, false);
  assert.equal(updateProductQuantity([], forest, variant.id, 0.5).added, false);
});

test("exposes photos only for the selected color", () => {
  assert.equal(colorImages(forest, "olive").length, 4);
  assert.match(colorImages(forest, "black")[0].src, /forest-black/u);
  assert.deepEqual(colorImages(forest, "bone"), []);
  assert.equal(colorImages(getProductBySlug("wave")!, "cream").length, 1);
});

test("related products exclude the source and prioritize shared collections in stable order", () => {
  const results = getRelatedProducts(forest);
  assert.ok(results.length > 0 && results.length <= 4);
  const ids = results.map(({ id }) => id);
  assert.equal(ids.length, new Set(ids).size);
  assert.ok(!ids.includes(forest.id));
  assert.equal(results[0].id, "alpine");
  assert.ok(results[0].collectionIds.includes("nature"));
  assert.deepEqual(results, getRelatedProducts(forest));
});

test("recent history validates IDs, deduplicates, excludes current and caps storage", () => {
  const values = ["wave", null, "forest", "bad/id", "wave", "moonrise"];
  assert.deepEqual(recentProductIds(values, "forest"), ["wave", "moonrise"]);
  assert.deepEqual(recordProductView(values, "wave"), ["wave", "forest", "moonrise"]);
  assert.equal(recordProductView(Array.from({ length: 10 }, (_, index) => `product-${index}`), "forest").length, recentLimit);
});
