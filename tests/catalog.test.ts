import assert from "node:assert/strict";
import { test } from "node:test";
import { catalogHref, catalogQueryEntries, clearCatalogFilters, parseCatalogQuery } from "../features/products/catalog/query";
import { getProductCatalog, queryProducts } from "../features/products/catalog/service";
import { getProducts } from "../features/products/service";

const products = getProducts();

test("parses repeated values, aliases, grouped prices, Persian digits and deduplicates selections", () => {
  const query = parseCatalogQuery({
    q: "  هودی   کوهستان  ", category: ["tshirts", "invalid", "tees", "hoodies"],
    collection: ["space", "cosmos"], color: ["black,cream", "black"], size: ["l", "M", "XXL"],
    inStock: "true", minPrice: "۹۹۰٬۰۰۰", maxPrice: "٧٠٠,٠٠٠", page: "۲", sort: "rating", view: "list",
  });
  assert.equal(query.q, "هودی کوهستان");
  assert.deepEqual(query.category, ["tees", "hoodies"]);
  assert.deepEqual(query.collection, ["cosmos"]);
  assert.deepEqual(query.color, ["black", "cream"]);
  assert.deepEqual(query.size, ["M", "L"]);
  assert.deepEqual([query.minPrice, query.maxPrice], [700_000, 990_000]);
  assert.equal(query.inStock, true);
  assert.equal(query.page, 2);
  assert.equal(query.sort, "rating");
  assert.equal(query.view, "list");
});

test("invalid query fields are ignored and default values are omitted from serialization", () => {
  const query = parseCatalogQuery({
    category: "other", color: "red", size: "xs", collection: "x", page: "-2",
    minPrice: "1e7", maxPrice: "99.2", sort: "fake", view: "table", inStock: "no",
  });
  assert.deepEqual(query, parseCatalogQuery({}));
  assert.equal(catalogHref(query), "/products");
  const valid = parseCatalogQuery({ category: "hoodies", color: ["black", "bone"], inStock: "1", page: "2" });
  assert.equal(catalogHref(valid, true), "/products?category=hoodies&color=black&color=bone&inStock=1&page=2#catalog-results");
});

test("clearing filters preserves the query, sorting and view, and resets the page", () => {
  const query = parseCatalogQuery({ q: "هودی", sort: "newest", color: "black", minPrice: "100", page: "3", view: "list" });
  assert.deepEqual(catalogQueryEntries(clearCatalogFilters(query)), [["q", "هودی"], ["sort", "newest"], ["view", "list"]]);
});

test("combines category and collection facets using OR within each group and AND across groups", () => {
  const query = parseCatalogQuery({ category: "hoodies", collection: ["nature", "cosmos"] });
  const result = queryProducts(products, query);
  assert.equal(result.total, 4);
  assert.ok(result.items.every((product) => product.categoryId === "hoodies"));
  const both = parseCatalogQuery({ category: ["tees", "hoodies"], collection: "cosmos" });
  assert.deepEqual(queryProducts(products, both).items.map(({ id }) => id).sort(), ["galaxy", "moonrise", "orbit"]);
});

test("requires color and size on the same variant, and tests stock on that variant", () => {
  const forest = products.find(({ id }) => id === "forest");
  assert.ok(forest);
  const variants = forest.variants.filter(({ color, size }) => (color === "black" && size === "XL") || (color === "olive" && size === "M"));
  const fixture = [{ ...forest, variants }];
  const noMatch = parseCatalogQuery({ color: "black", size: "M" });
  assert.equal(queryProducts(fixture, noMatch).total, 0);
  const combination = parseCatalogQuery({ color: ["black", "cream"], size: ["XL", "S"] });
  assert.equal(queryProducts(fixture, combination).total, 1);
  assert.equal(queryProducts(fixture, { ...combination, inStock: true }).total, 0);
  assert.equal(queryProducts(fixture, { ...combination, color: ["black", "olive"], size: ["M", "XL"], inStock: true }).total, 1);
});

test("price boundaries are inclusive and discount uses the payable and compare-at prices", () => {
  const query = parseCatalogQuery({ minPrice: "1490000", maxPrice: "1490000", onSale: "1" });
  assert.deepEqual(queryProducts(products, query).items.map(({ id }) => id), ["alpine"]);
  assert.equal(queryProducts(products, { ...query, minPrice: 1_490_001, maxPrice: 2_000_000 }).total, 0);
  const invalidDiscount = products.map((product) => ({ ...product, compareAtPriceToman: product.priceToman }));
  assert.equal(queryProducts(invalidDiscount, { ...query, minPrice: undefined, maxPrice: undefined }).total, 0);
});

test("searches Persian and Latin forms before sorting", () => {
  const persian = parseCatalogQuery({ q: "  هودي   كوهستان " });
  assert.deepEqual(queryProducts(products, persian).items.map(({ id }) => id), ["alpine"]);
  assert.deepEqual(queryProducts(products, parseCatalogQuery({ q: "گیاه شناسی" })).items.map(({ id }) => id), ["botanical"]);
  assert.deepEqual(queryProducts(products, parseCatalogQuery({ q: "ORBIT" })).items.map(({ id }) => id), ["orbit"]);
});

test("sorts by stable mock data, preserves ties, paginates after sorting and never mutates the source", () => {
  const before = JSON.stringify(products);
  assert.equal(queryProducts(products, parseCatalogQuery({ sort: "newest" })).items[0].id, "galaxy");
  assert.equal(queryProducts(products, parseCatalogQuery({ sort: "best-selling" })).items[0].id, "forest");
  assert.equal(queryProducts(products, parseCatalogQuery({ sort: "rating" })).items[0].id, "forest");
  assert.equal(queryProducts(products, parseCatalogQuery({ sort: "price-desc" })).items[0].id, "galaxy");
  const query = parseCatalogQuery({ sort: "price-asc" });
  const sorted = queryProducts(products, query, products.length).items;
  assert.equal(sorted[0].id, "silence");
  assert.ok(sorted.findIndex(({ id }) => id === "moonrise") < sorted.findIndex(({ id }) => id === "wave"));
  const second = queryProducts(products, { ...query, page: 2 }, 3);
  assert.deepEqual(second.items, sorted.slice(3, 6));
  assert.equal(second.hasPreviousPage, true);
  assert.equal(second.hasNextPage, true);
  assert.equal(queryProducts(products, { ...query, page: 99 }, 3).page, 4);
  assert.equal(JSON.stringify(products), before);
});

test("returns dataset-driven filter options and a real second page", () => {
  const result = getProductCatalog(parseCatalogQuery({}));
  assert.equal(result.total, products.length);
  assert.equal(result.items.length, 8);
  assert.equal(result.totalPages, 2);
  assert.equal(result.availableFilters.minPrice, 690_000);
  assert.equal(result.availableFilters.maxPrice, 1_890_000);
  assert.deepEqual(result.availableFilters.sizes, ["S", "M", "L", "XL"]);
});
