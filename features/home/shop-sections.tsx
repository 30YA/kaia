import { collectionHref } from "@/features/collections/location";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ArrowLink } from "@/components/ui/primitives";
import { BrandMark } from "@/components/ui/brand";
import { getCategories } from "@/features/products/service";
import { ProductCard } from "@/features/products/product-card";
import type { Collection, Product } from "@/features/products/types";
import { catalogHref, catalogPath } from "../products/catalog/query";
import { categoryTiles } from "./content";
import { CatalogFilters } from "./catalog-filters";

const imageTile = "group relative isolate grid w-full items-end overflow-clip rounded-panel border border-footer-line bg-campaign text-image-text after:pointer-events-none after:absolute after:inset-0 after:-z-10 after:bg-[linear-gradient(to_top,var(--image-shade),transparent_85%)]";
const tilePhoto = "-z-20 motion-safe:transition-transform motion-safe:duration-[230ms] motion-safe:group-hover:scale-[1.035]";
const featuredOrder = ["forest", "wave", "alpine", "orbit"];

export function Categories() {
  return (
    <section id="categories" className="shell mt-4 wide:mt-5" aria-labelledby="category-title">
      <h2 id="category-title" className="mb-3 text-base wide:sr-only">دسته‌بندی محصولات</h2>
      <div className="grid grid-cols-2 gap-2.5 wide:grid-cols-4 wide:gap-card-gap">
        {categoryTiles.map(({ id, href, label, image, icon: Icon }) => (
          <Link key={id} href={href} prefetch={false}
            className={`${imageTile} min-h-[96px] px-3 py-3 hover:border-campaign-accent wide:min-h-[108px] wide:px-4`}>
            <Image className={`${tilePhoto} object-[center_45%]`} src={image} alt="" fill sizes="(max-width: 640px) 48vw, 340px" />
            <div className="flex items-end justify-between gap-2">
              <div><Icon size={20} strokeWidth={1.4} aria-hidden="true" className="mb-1.5 text-campaign-accent" /><h3 className="text-label wide:text-base">{label}</h3></div>
              <ArrowLeft size={17} aria-hidden="true" className="mb-0.5 shrink-0 text-campaign-accent" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function Collections({ collections }: { collections: readonly Collection[] }) {
  return (
    <section id="collections" className="shell mt-section" aria-labelledby="collection-title">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-3">
        <h2 id="collection-title">مجموعه‌های کایا</h2>
        <ArrowLink href={catalogPath}>مشاهده همه محصولات</ArrowLink>
      </div>
      <div className="grid gap-3 wide:grid-cols-2 wide:gap-card-gap">
        {collections.map(({ id, name, description, image }) => {
          const main = id === "nature";
          return <Link key={id} href={collectionHref(id)} prefetch={false}
            className={`${imageTile} ${main ? "min-h-64 wide:col-span-2 wide:min-h-[310px]" : "min-h-48 wide:min-h-60"} hover:border-campaign-accent`}>
            <Image className={`${tilePhoto} ${main ? "object-[center_46%]" : "object-[center_35%]"}`}
              src={main ? "/images/brand/v2/alpine.webp" : image.src}
              alt={main ? "قله‌ای برفی در میان مه و درختان پاییزی" : image.alt} fill
              sizes={main ? "(max-width: 1440px) 96vw, 1336px" : "(max-width: 640px) 94vw, 670px"} />
            <div className="flex flex-wrap items-end justify-between gap-4 p-5 wide:p-7">
              <div><h3 className="text-heading">{name}</h3><p className="mt-1 text-label text-footer-copy">{description}</p></div>
              <span className="inline-flex min-h-touch items-center gap-2 rounded-lg bg-campaign-button px-4 text-label font-bold text-campaign-button-foreground">
                مشاهده مجموعه<ArrowLeft size={17} aria-hidden="true" />
              </span>
            </div>
          </Link>;
        })}
      </div>
    </section>
  );
}

export function Catalog({ products, collections }: { products: readonly Product[]; collections: readonly Collection[] }) {
  const filters = [
    { id: "products", name: "منتخب", href: "#products" },
    { id: "best", name: "پرفروش‌ها", href: catalogHref({ sort: "best-selling" }) },
    { id: "new", name: "تازه‌ها", href: catalogHref({ sort: "newest" }) },
    ...getCategories().map((category) => ({ ...category, href: catalogHref({ category: [category.id] }) })),
    ...collections.map(({ id, name }) => ({ id, name, href: catalogHref({ collection: [id] }) })),
    { id: "all", name: "همه محصولات", href: catalogPath },
  ];
  const byDate = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const latest = new Set(byDate.filter((product) => product.isNew).slice(0, 4).map(({ id }) => id));
  const arranged = [
    ...byDate.filter(({ id }) => latest.has(id)),
    ...featuredOrder.flatMap((id) => products.filter((product) => product.id === id && !latest.has(id))),
    ...byDate.filter(({ id }) => !featuredOrder.includes(id) && !latest.has(id)),
  ];

  return (
    <section className="shell catalog relative mt-8 wide:mt-10" aria-labelledby="catalog-title">
      {filters.map(({ id }) => <span className="filter-anchor pointer-events-none absolute top-0" id={id} key={id} aria-hidden="true" />)}
      <div className="grid gap-5 lg:grid-cols-[minmax(175px,1fr)_minmax(0,4fr)] lg:items-start xl:gap-8">
        <div className="lg:pt-3">
          <span className="inline-flex min-h-7 items-center rounded-md bg-muted px-2.5 text-caption font-bold text-accent">تازه‌ترین‌ها</span>
          <h2 id="catalog-title" className="mt-2 lg:mt-3">محصولات جدید کایا</h2>
          <p className="mt-2 max-w-[30ch] text-label leading-[1.8] text-muted-foreground">انتخاب‌هایی تازه، با طراحی مینیمال و الهام‌گرفته از طبیعت.</p>
          <ArrowLink href={catalogPath} className="action mt-3 border-control hover:border-accent lg:mt-6">مشاهده همه محصولات</ArrowLink>
        </div>
        <div className="product-grid grid min-w-0 grid-cols-2 gap-card-gap md:grid-cols-4">
          {arranged.map((product) => <div key={product.id} data-groups={[
            product.categoryId, ...product.collectionIds, latest.has(product.id) && "landing",
            product.isFeatured && "products", product.isBestSeller && "best", product.isNew && "new",
          ].filter(Boolean).join(" ")}><ProductCard product={product} /></div>)}
        </div>
      </div>
      <CatalogFilters filters={filters} />
    </section>
  );
}

export function BestSellers({ products }: { products: readonly Product[] }) {
  const best = [...products].filter(({ isBestSeller }) => isBestSeller).sort((a, b) => b.salesCount - a.salesCount).slice(0, 4);

  return (
    <section className="shell mt-section" aria-labelledby="best-sellers-title">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-3">
        <h2 id="best-sellers-title" className="flex items-center gap-2"><BrandMark className="hidden w-9 text-accent wide:block" />پرفروش‌ترین‌ها</h2>
        <ArrowLink href={catalogHref({ sort: "best-selling" })}>مشاهده همه پرفروش‌ها</ArrowLink>
      </div>
      <div className="grid grid-cols-2 gap-card-gap md:grid-cols-4">
        {best.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </section>
  );
}
