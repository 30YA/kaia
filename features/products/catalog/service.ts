import { getCollections } from "../../collections/service";
import { searchProducts } from "../../search/search";
import { isOnSale } from "../pricing";
import { colors, sizes } from "../options";
import { getCategories, getProducts } from "../service";
import type { CollectionId, Product } from "../types";
import { catalogPageSize, emptyFilters, type CatalogQuery } from "./query";

function filterProducts(products: readonly Product[], query: CatalogQuery) {
  const hasVariantFilter = query.color.length || query.size.length || query.inStock;
  return searchProducts(products, query.q).filter((product) => (
    (!query.category.length || query.category.includes(product.categoryId)) &&
    (!query.collection.length || product.collectionIds.some((id) => query.collection.includes(id))) &&
    (query.minPrice === undefined || product.priceToman >= query.minPrice) &&
    (query.maxPrice === undefined || product.priceToman <= query.maxPrice) &&
    (!query.onSale || isOnSale(product)) &&
    (!hasVariantFilter || product.variants.some((variant) => (
      (!query.color.length || query.color.includes(variant.color)) &&
      (!query.size.length || query.size.includes(variant.size)) &&
      (!query.inStock || variant.stock > 0)
    )))
  ));
}

const sortComparators: Record<CatalogQuery["sort"], (a: Product, b: Product) => number> = {
  default: (a, b) => Number(b.isFeatured) - Number(a.isFeatured),
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  "best-selling": (a, b) => b.salesCount - a.salesCount,
  "price-asc": (a, b) => a.priceToman - b.priceToman,
  "price-desc": (a, b) => b.priceToman - a.priceToman,
  rating: (a, b) => b.rating - a.rating,
};

export function queryProducts(products: readonly Product[], query: CatalogQuery, pageSize = catalogPageSize) {
  const sorted = filterProducts(products, query).sort(sortComparators[query.sort]);
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, query.page), totalPages);
  const items = sorted.slice((page - 1) * pageSize, page * pageSize);
  return { items, total, page, pageSize, totalPages, hasNextPage: page < totalPages, hasPreviousPage: page > 1 };
}

function getFilterOptions(products: readonly Product[]) {
  const variants = products.flatMap((product) => product.variants);
  const prices = products.map(({ priceToman }) => priceToman);

  return {
    categories: getCategories().map((category) => ({
      ...category, count: products.filter(({ categoryId }) => categoryId === category.id).length,
    })),
    collections: getCollections().map(({ id, name }) => ({
      id, name, count: products.filter(({ collectionIds }) => collectionIds.includes(id)).length,
    })),
    colors: Array.from(new Set(variants.map(({ color }) => color))).map((id) => ({ id, ...colors[id] })),
    sizes: sizes.filter((size) => variants.some((variant) => variant.size === size)),
    minPrice: prices.length ? Math.min(...prices) : 0,
    maxPrice: prices.length ? Math.max(...prices) : 0,
  };
}

export function getProductCatalog(query: CatalogQuery) {
  const products = getProducts();
  return { ...queryProducts(products, query), availableFilters: getFilterOptions(products) };
}

export function getCollectionProducts(collection: CollectionId, limit = catalogPageSize) {
  return queryProducts(getProducts(), {
    ...emptyFilters, collection: [collection], q: "", sort: "default", view: "grid", page: 1,
  }, limit);
}

export type CatalogResult = ReturnType<typeof getProductCatalog>;
export type CatalogFilterOptions = CatalogResult["availableFilters"];
