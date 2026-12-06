import { categories, sizes } from "../options";
import type { CategoryId, CollectionId, ColorId, ProductSize } from "../types";

export const catalogPath = "/products";
export const catalogPageSize = 8;

export const sortOptions = [
  { id: "default", label: "پیشنهاد کایا" },
  { id: "newest", label: "جدیدترین" },
  { id: "best-selling", label: "پرفروش‌ترین" },
  { id: "price-asc", label: "ارزان‌ترین" },
  { id: "price-desc", label: "گران‌ترین" },
  { id: "rating", label: "بالاترین امتیاز" },
] as const;

export type CatalogSort = typeof sortOptions[number]["id"];
export type CatalogView = "grid" | "list";
export type CatalogParams = Record<string, string | string[] | undefined>;

export interface CatalogFilters {
  category: CategoryId[];
  collection: CollectionId[];
  color: ColorId[];
  size: ProductSize[];
  minPrice?: number;
  maxPrice?: number;
  inStock: boolean;
  onSale: boolean;
}

export interface CatalogQuery extends CatalogFilters {
  q: string;
  sort: CatalogSort;
  view: CatalogView;
  page: number;
}

export const emptyFilters: CatalogFilters = {
  category: [], collection: [], color: [], size: [], inStock: false, onSale: false,
};

const categoryIds = Object.values(categories).map(({ id }) => id);
const colorIds: ColorId[] = ["black", "bone", "cream", "olive", "charcoal"];
const collectionIds = ["nature", "art", "cosmos"] as const satisfies readonly CollectionId[];

function values(params: CatalogParams, key: string) {
  const value = params[key];
  return typeof value === "string" ? [value] : value ?? [];
}

function selection<T extends string>(params: CatalogParams, key: string, allowed: readonly T[], normalize = (item: string) => item.toLowerCase()) {
  const entries = new Set(values(params, key).flatMap((value) => value.split(",")).map((item) => normalize(item.trim())));
  return allowed.filter((id) => entries.has(id));
}

export function cleanSearchTerm(value: string) {
  return value.trim().replace(/\s+/gu, " ").slice(0, 100);
}

function integer(value = "", grouped = false) {
  const normalized = value.trim().replace(/[۰-۹٠-٩]/gu, (digit) => String(digit.charCodeAt(0) & 15));
  const digits = grouped ? normalized.replace(/[٬,\s]/gu, "") : normalized;
  if (!/^\d+$/u.test(digits)) return undefined;
  const number = Number(digits);
  return Number.isSafeInteger(number) ? number : undefined;
}

export function parseCatalogQuery(params: CatalogParams): CatalogQuery {
  const first = (key: string) => values(params, key)[0];
  const sort = sortOptions.find(({ id }) => id === first("sort"))?.id ?? "default";
  let minPrice = integer(first("minPrice"), true);
  let maxPrice = integer(first("maxPrice"), true);
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  return {
    q: cleanSearchTerm(first("q") ?? ""),
    category: selection(params, "category", categoryIds, (value) => value.toLowerCase() === "tshirts" ? "tees" : value.toLowerCase()),
    collection: selection(params, "collection", collectionIds, (value) => value.toLowerCase() === "space" ? "cosmos" : value.toLowerCase()),
    color: selection(params, "color", colorIds),
    size: selection(params, "size", sizes, (value) => value.toUpperCase()),
    minPrice,
    maxPrice,
    inStock: /^(1|true)$/u.test(first("inStock") ?? ""),
    onSale: /^(1|true)$/u.test(first("onSale") ?? ""),
    sort,
    view: first("view") === "list" ? "list" : "grid",
    page: Math.max(1, integer(first("page")) ?? 1),
  };
}

export function catalogQueryEntries(query: Partial<CatalogQuery>): [string, string][] {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  for (const key of ["category", "collection", "color", "size"] as const) {
    for (const value of query[key] ?? []) params.append(key, value);
  }
  if (query.minPrice !== undefined) params.set("minPrice", String(query.minPrice));
  if (query.maxPrice !== undefined) params.set("maxPrice", String(query.maxPrice));
  if (query.inStock) params.set("inStock", "1");
  if (query.onSale) params.set("onSale", "1");
  if (query.sort && query.sort !== "default") params.set("sort", query.sort);
  if (query.view && query.view !== "grid") params.set("view", query.view);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  return [...params.entries()];
}

export function catalogHref(query: Partial<CatalogQuery> = {}, anchor = false) {
  const params = new URLSearchParams(catalogQueryEntries(query)).toString();
  return `${catalogPath}${params ? `?${params}` : ""}${anchor ? "#catalog-results" : ""}`;
}

export function clearCatalogFilters(query: CatalogQuery): CatalogQuery {
  return { ...query, ...emptyFilters, minPrice: undefined, maxPrice: undefined, page: 1 };
}
