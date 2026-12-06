import Link from "next/link";
import { catalogHref, catalogPath } from "../products/catalog/query";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { ArrowLink } from "@/components/ui/primitives";
import { getCategories } from "@/features/products/service";
import { ProductCard } from "@/features/products/product-card";
import type { Collection, Product } from "@/features/products/types";
import { categoryTiles } from "./content";
import { CatalogFilters } from "./catalog-filters";

const imageTile = "group relative isolate grid w-full items-end overflow-clip rounded-panel bg-muted text-image-text after:absolute after:inset-0 after:-z-10 after:bg-[linear-gradient(to_top,var(--image-shade),transparent_82%)]";
const tilePhoto = "-z-20 motion-safe:transition-transform motion-safe:duration-[230ms] motion-safe:group-hover:scale-[1.035]";
const sectionHeading = "flex items-center justify-between gap-3";

export function Categories() {
  return (
    <section className="shell mt-[clamp(26px,3vw,42px)]" aria-labelledby="category-title">
      <div className={`${sectionHeading} mb-4`}><h2 id="category-title">خرید بر اساس دسته‌بندی</h2></div>
      <div className="grid grid-cols-2 gap-card-gap wide:grid-cols-4">
        {categoryTiles.map(({ id, href, label, image }) => (
          <Link key={id} href={href} prefetch={false} className={`${imageTile} min-h-28 aspect-[1.37] p-[clamp(12px,1.45vw,22px)] wide:aspect-[1.85]`}>
            <Image className={`${tilePhoto} ${id === "new" ? "object-[center_35%]" : "object-[center_38%]"}`} src={image} alt="" fill sizes="(max-width: 640px) 47vw, (max-width: 1440px) 24vw, 320px" />
            <div><h3 className="text-[clamp(1rem,1.65vw,1.5rem)]">{label}</h3><span className="inline-flex items-center gap-1.5 text-caption">مشاهده <ArrowLeft size={15} aria-hidden="true" /></span></div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function Collections({ collections }: { collections: readonly Collection[] }) {
  return (
    <section id="collections" className="shell mt-section" aria-labelledby="collection-title">
      <div className={`${sectionHeading} mb-4`}>
        <h2 id="collection-title">مجموعه‌های کایا</h2>
        <ArrowLink href={catalogPath}>مشاهده همه محصولات</ArrowLink>
      </div>
      <div className="grid grid-cols-2 gap-card-gap wide:grid-cols-3">
        {collections.map(({ id, name, description, image }) => (
          <Link key={id} href={catalogHref({ collection: [id] })} prefetch={false} className={`${imageTile} aspect-[1.65] min-h-[148px] max-wide:last:col-span-full max-wide:last:aspect-[2.25] wide:min-h-[175px]`}>
            <Image className={`${tilePhoto} object-[center_35%]`} src={image.src} alt={image.alt} fill sizes={id === "cosmos" ? "(max-width: 640px) calc(100vw - 32px), (max-width: 1440px) 31vw, 430px" : "(max-width: 640px) calc(50vw - 22px), (max-width: 1440px) 31vw, 430px"} />
            <div className="flex flex-col gap-1.5 p-[clamp(14px,1.8vw,26px)] wide:flex-row wide:items-end wide:justify-between wide:gap-2.5"><div><h3 className="mb-[3px] text-[clamp(1.1rem,1.85vw,1.7rem)]">{name}</h3><p className="text-caption">{description}</p></div><span className="grid size-[30px] shrink-0 place-items-center self-end rounded-full border border-current group-hover:bg-image-button group-hover:text-image-button-text wide:size-10"><ArrowLeft size={19} aria-hidden="true" /></span></div>
          </Link>
        ))}
      </div>
    </section>
  );
}

const featuredOrder = ["forest", "wave", "alpine", "orbit"];

export function Catalog({ products, collections }: { products: readonly Product[]; collections: readonly Collection[] }) {
  const filters = [
    { id: "products", name: "منتخب", href: "#products" },
    { id: "best", name: "پرفروش‌ها", href: catalogHref({ sort: "best-selling" }) },
    { id: "new", name: "تازه‌ها", href: catalogHref({ sort: "newest" }) },
    ...getCategories().map((category) => ({ ...category, href: catalogHref({ category: [category.id] }) })),
    ...collections.map(({ id, name }) => ({ id, name, href: catalogHref({ collection: [id] }) })),
    { id: "all", name: "همه محصولات", href: catalogPath },
  ];
  const arranged = [
    ...featuredOrder.flatMap((id) => products.filter((product) => product.id === id)),
    ...products.filter(({ id }) => !featuredOrder.includes(id)).sort((first, second) => second.createdAt.localeCompare(first.createdAt)),
  ];

  return (
    <section className="shell catalog relative mt-section" aria-labelledby="catalog-title">
      {filters.map(({ id }) => <span className="filter-anchor pointer-events-none absolute top-0" id={id} key={id} aria-hidden="true" />)}
      <div className={`${sectionHeading} mb-2.5`}>
        <h2 id="catalog-title">محصولات کایا</h2>
        <ArrowLink href={catalogPath}>مشاهده همه محصولات</ArrowLink>
      </div>
      <CatalogFilters filters={filters} />
      <div className="product-grid grid grid-cols-2 gap-card-gap wide:grid-cols-3 lg:grid-cols-4">
        {arranged.map((product) => <div key={product.id} data-groups={[
          product.categoryId, ...product.collectionIds,
          product.isFeatured && "products", product.isBestSeller && "best", product.isNew && "new",
        ].filter(Boolean).join(" ")}><ProductCard product={product} /></div>)}
      </div>
    </section>
  );
}
