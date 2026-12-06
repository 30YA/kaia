import { categories, colors } from "../options";
import { getCollections } from "../../collections/service";
import { formatPrice } from "../../../lib/format";
import type { ProductImage, CategoryId, CollectionId } from "../types";
import { catalogHref, type CatalogQuery } from "./query";

interface CatalogBanner {
  title: string;
  description: string;
  image?: ProductImage;
  label?: string;
  metadataTitle: string;
  panoramic?: boolean;
}

const storeBanner: CatalogBanner = {
  title: "فروشگاه کایا",
  description: "طرح‌های اختصاصی، برای هر روز و هر داستان.",
  image: { src: "/images/hero/campaign.webp", alt: "مدل با تیشرت کرم کایا و طرح کوهستان و خورشید" },
  metadataTitle: "فروشگاه کایا | تیشرت و هودی با طراحی اختصاصی",
  panoramic: true,
};

const categoryBanners: Record<CategoryId, CatalogBanner> = {
  tees: {
    ...storeBanner,
    title: "مجموعه تیشرت‌ها",
    description: "تیشرت‌هایی با طراحی اختصاصی، الهام‌گرفته از طبیعت، هنر و زندگی روزمره.",
    label: "تیشرت‌ها",
    metadataTitle: "خرید تیشرت مینیمال | کایا",
  },
  hoodies: {
    title: "مجموعه هودی‌ها",
    description: "راحتی روزمره، با طراحی‌هایی متفاوت و ماندگار.",
    image: { src: "/images/products/botanical.webp", alt: "هودی استخوانی کایا با چاپ گیاه‌شناسی" },
    label: "هودی‌ها",
    metadataTitle: "هودی‌های اختصاصی و مینیمال | کایا",
  },
};

const collectionTitles: Record<CollectionId, string> = {
  nature: "الهام‌گرفته از طبیعت",
  art: "هنر، فراتر از بوم",
  cosmos: "فراتر از زمین",
};

export function catalogBanner(query: CatalogQuery): CatalogBanner {
  if (query.q) return {
    title: "نتایج جست‌وجو",
    description: "محصولات کایا برای عبارت جست‌وجوی شما.",
    label: "جست‌وجو",
    metadataTitle: "جست‌وجوی محصولات | کایا",
  };

  const collection = query.collection.length === 1 && getCollections().find(({ id }) => id === query.collection[0]);
  if (collection) return {
    title: collectionTitles[collection.id],
    description: collection.description,
    label: collection.name,
    image: collection.image,
    metadataTitle: `${collection.name} | کایا`,
  };

  return query.category.length === 1 ? categoryBanners[query.category[0]] : storeBanner;
}

export function activeFilters(query: CatalogQuery) {
  const remove = (label: string, changes: Partial<CatalogQuery>) => ({ label, href: catalogHref({ ...query, ...changes, page: 1 }) });
  const collections = getCollections();

  return [
    ...query.category.map((id) => remove(categories[id].name, { category: query.category.filter((value) => value !== id) })),
    ...query.collection.map((id) => remove(collections.find((collection) => collection.id === id)?.name ?? "مجموعه", { collection: query.collection.filter((value) => value !== id) })),
    ...query.color.map((id) => remove(colors[id].name, { color: query.color.filter((value) => value !== id) })),
    ...query.size.map((id) => remove(`سایز ${id}`, { size: query.size.filter((value) => value !== id) })),
    ...(query.minPrice === undefined ? [] : [remove(`از ${formatPrice(query.minPrice)}`, { minPrice: undefined })]),
    ...(query.maxPrice === undefined ? [] : [remove(`تا ${formatPrice(query.maxPrice)}`, { maxPrice: undefined })]),
    ...(query.inStock ? [remove("فقط کالاهای موجود", { inStock: false })] : []),
    ...(query.onSale ? [remove("فقط تخفیف‌دارها", { onSale: false })] : []),
  ];
}

export function getCanonicalCatalog(query: CatalogQuery) {
  if (query.q) return catalogHref();
  if (query.collection.length === 1 && query.category.length === 0) return catalogHref({ collection: query.collection });
  if (query.category.length === 1 && query.collection.length === 0) return catalogHref({ category: query.category });
  return catalogHref();
}
