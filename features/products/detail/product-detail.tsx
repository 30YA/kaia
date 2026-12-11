import Image from "next/image";
import Link from "next/link";
import { ChevronDown, ChevronLeft, Compass, List, MessageCircle, PackageCheck, Shirt, Truck } from "lucide-react";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/ui/brand";
import { getCollections } from "@/features/collections/service";
import { RecentlyViewed } from "@/features/recently-viewed/recently-viewed";
import { catalogHref } from "../catalog/query";
import { categories } from "../options";
import { ProductCard } from "../product-card";
import { getRelatedProducts } from "../service";
import type { Product } from "../types";
import { sampleCare, sizeGuides } from "./content";
import { detailCards } from "./product-detail-layout";
import { ProductPurchase } from "./product-purchase";

function Breadcrumb({ product }: { product: Product }) {
  const category = categories[product.categoryId];
  const crumbs = [
    { href: "/", name: "خانه" },
    { href: catalogHref(), name: "محصولات" },
    { href: catalogHref({ category: [category.id] }), name: category.name },
  ];
  return (
    <div className="relative isolate overflow-clip lg:mb-5">
      <Image src="/images/brand/v2/alpine.webp" alt="" fill sizes="100vw" className="-z-20 hidden object-[50%_42%] opacity-60 lg:block" />
      <div className="absolute inset-0 -z-10 hidden bg-linear-to-b from-background via-background/35 to-background lg:block" />
      <div className="shell flex min-h-12 items-center justify-between gap-5 lg:min-h-[108px]">
        <nav aria-label="مسیر صفحه" className="min-w-0">
          <ol className="flex flex-wrap items-center gap-x-1.5 text-caption text-muted-foreground lg:gap-x-2.5 lg:text-label">
            {crumbs.map(({ href, name }) => <li key={href} className="flex items-center gap-1.5 lg:gap-2.5">
              <Link href={href} prefetch={false} className="py-2 hover:text-accent">{name}</Link>
              <ChevronLeft size={13} aria-hidden="true" />
            </li>)}
            <li aria-current="page" className="font-bold text-foreground">{product.name}</li>
          </ol>
        </nav>
        <p className="hidden items-center gap-3 text-label text-foreground lg:flex">
          <BrandMark className="w-8 shrink-0 text-accent" /> فراتر از لباس، بخشی از هویت تو
        </p>
      </div>
    </div>
  );
}

function ProductDisclosure({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <details className="group border-b border-border">
      <summary className="flex min-h-touch cursor-pointer list-none items-center gap-2.5 px-1.5 py-2 text-label font-bold hover:text-accent [&::-webkit-details-marker]:hidden">
        <span className="text-accent" aria-hidden="true">{icon}</span>
        <span className="flex-1">{title}</span>
        <ChevronDown size={17} aria-hidden="true" className="group-open:rotate-180 motion-safe:transition-transform" />
      </summary>
      <div className="px-2 pt-1 pb-4 text-label text-muted-foreground">{children}</div>
    </details>
  );
}

function ProductInformation({ product }: { product: Product }) {
  const collections = getCollections().filter(({ id }) => product.collectionIds.includes(id));
  const information = product.detail;
  return (
    <>
      <ul className="mt-5 grid grid-cols-3 divide-x divide-border py-2 text-center text-caption text-muted-foreground">
        {[
          { Icon: Compass, name: "طرح اختصاصی کایا" },
          { Icon: Shirt, name: "راهنمای اندازهٔ لباس" },
          { Icon: PackageCheck, name: "راهنمای ارسال و بازگشت" },
        ].map(({ Icon, name }) => (
          <li key={name} className="grid content-start justify-items-center gap-1.5 px-1"><Icon size={20} className="text-accent" strokeWidth={1.5} aria-hidden="true" />{name}</li>
        ))}
      </ul>
      <Link href={`/size-guide?type=${product.categoryId}`} className="inline-flex min-h-touch items-center text-label text-accent underline">راهنمای عمومی سایزبندی</Link>
      <section aria-label="اطلاعات محصول" className="mt-4 border-t border-border">
        <ProductDisclosure title="مشخصات محصول" icon={<List size={18} />}>
          {information && <p className="mb-2">مشخصات نمونهٔ این محصول</p>}
          <dl className="grid gap-1.5">
            <div className="flex flex-wrap gap-2"><dt className="text-foreground">دسته‌بندی</dt><dd>{categories[product.categoryId].name}</dd></div>
            <div className="flex flex-wrap gap-2"><dt className="text-foreground">مجموعه</dt><dd>{collections.map(({ name }) => name).join("، ")}</dd></div>
            {information?.specifications.map(({ label, value }) =>
              <div key={label} className="flex flex-wrap gap-2"><dt className="text-foreground">{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </ProductDisclosure>
        <ProductDisclosure title="شست‌وشو و نگهداری" icon={<Shirt size={18} />}>
          <p>راهنمای نمونه برای این لباس. دستور روی لیبل لباس اولویت دارد.</p>
          <ul className="mt-2 list-disc space-y-1 ps-5">{(information?.care ?? sampleCare[product.categoryId]).map((line) => <li key={line}>{line}</li>)}</ul>
        </ProductDisclosure>
        <ProductDisclosure title="ارسال و بازگشت کالا" icon={<Truck size={18} />}>
          <p>هزینه و زمان ارسال آزمایشی به مقصد و روش انتخاب‌شده بستگی دارد.</p>
          <div className="flex flex-wrap gap-x-4">
            <Link href="/shipping" className="inline-flex min-h-touch items-center text-accent underline">ارسال و تحویل</Link>
            <Link href="/returns" className="inline-flex min-h-touch items-center text-accent underline">بازگشت و تعویض</Link>
          </div>
        </ProductDisclosure>
        <ProductDisclosure title="نظرات" icon={<MessageCircle size={18} />}>هنوز نظری برای این محصول ثبت نشده است.</ProductDisclosure>
      </section>
    </>
  );
}

export function ProductDetail({ product }: { product: Product }) {
  const related = getRelatedProducts(product);
  const guide = sizeGuides[product.categoryId];
  return (
    <>
      <Breadcrumb product={product} />
      <div data-product-detail className="shell pb-section">
        <ProductPurchase
          key={product.id}
          product={product}
          sizeGuide={{ ...guide, measurements: guide.measurements.filter(({ size }) => product.sizes.includes(size)) }}
          summary={<div className="space-y-2">
            <h1 className="text-[clamp(1.7rem,3.8vw,3rem)] leading-[1.2]">{product.name}</h1>
            <p className="text-[clamp(.875rem,1.6vw,1.02rem)] text-secondary">{product.description}</p>
            {product.detail?.note && <p className="text-label text-muted-foreground">{product.detail.note}</p>}
          </div>}
          information={<ProductInformation product={product} />}
        />
        {related.length > 0 && <section aria-labelledby="related-heading" className="mt-10 lg:mt-13">
          <div className="mb-5 flex items-center gap-3 sm:gap-4">
            <BrandMark className="w-9 shrink-0 text-accent" />
            <h2 id="related-heading" className="shrink-0">محصولات مرتبط</h2>
            <span className="h-px flex-1 bg-border" aria-hidden="true" />
          </div>
          <div className={detailCards}>{related.map((entry) => <ProductCard key={entry.id} product={entry} layout="catalog" />)}</div>
        </section>}
        <RecentlyViewed key={`recently-viewed-${product.id}`} currentId={product.id} />
      </div>
    </>
  );
}
