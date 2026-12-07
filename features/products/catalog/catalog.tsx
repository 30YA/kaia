import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { EmptyState } from "@/components/ui/primitives";
import { formatNumber } from "@/lib/format";
import { ProductCard } from "../product-card";
import { DesktopFilters } from "./filter-form";
import { activeFilters, catalogBanner } from "./presentation";
import { catalogHref, catalogPath, catalogQueryEntries, clearCatalogFilters, type CatalogQuery } from "./query";
import type { CatalogResult } from "./service";
import { CatalogNavigation, CatalogPending } from "./navigation";
import { CatalogToolbar } from "./toolbar";

export const catalogLayout = "grid gap-y-6 lg:grid-cols-[244px_minmax(0,1fr)] lg:gap-x-6 xl:grid-cols-[260px_minmax(0,1fr)] xl:gap-x-8";
export const catalogGrid = "grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-4 xl:grid-cols-4 xl:gap-x-5 xl:gap-y-8";

export function ProductCatalog({ query, result }: { query: CatalogQuery; result: CatalogResult }) {
  const filters = activeFilters(query);
  const banner = catalogBanner(query);
  const list = query.view === "list";

  return (
    <CatalogNavigation query={query}>
      <div className="shell pb-12 wide:pb-16">
        <CatalogHeading query={query} banner={banner} />
        <div className={`${catalogLayout} mt-5 wide:mt-7`}>
          <DesktopFilters query={query} options={result.availableFilters} activeCount={filters.length} />
          <section id="catalog-results" className="min-w-0" aria-labelledby="catalog-results-title" tabIndex={-1}>
            <h2 id="catalog-results-title" className="sr-only">نتایج محصولات</h2>
            <CatalogToolbar query={query} total={result.total} activeCount={filters.length} options={result.availableFilters} />
            {filters.length > 0 && <div role="group" aria-label="فیلترهای فعال" className="mt-4 flex items-center gap-2 overflow-x-auto pb-2 wide:flex-wrap">
              {filters.map(({ href, label }) => (
                <Link key={href} href={href} prefetch={false} scroll={false} aria-label={`حذف فیلتر ${label}`}
                  className="inline-flex min-h-touch shrink-0 items-center gap-1.5 rounded-lg border border-border bg-muted px-3 text-caption focus-visible:-outline-offset-2 hover:border-accent">
                  {label}<X size={14} aria-hidden="true" />
                </Link>
              ))}
              <Link href={catalogHref(clearCatalogFilters(query))} prefetch={false} scroll={false}
                className="inline-flex min-h-touch shrink-0 items-center px-1 text-caption text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                پاک کردن همه فیلترها
              </Link>
            </div>}
            <CatalogPending list={list} count={result.items.length}>
              {result.items.length ? (
                <div className={`${list ? "grid grid-cols-2 gap-3 wide:grid-cols-1 wide:gap-4" : catalogGrid} mt-5`} data-catalog-view={query.view}>
                  {result.items.map((product) => <ProductCard key={product.id} product={product} layout={list ? "list" : "catalog"} />)}
                </div>
              ) : <CatalogEmpty query={query} />}
            </CatalogPending>
            <Pagination query={query} result={result} />
          </section>
        </div>
      </div>
    </CatalogNavigation>
  );
}

function CatalogHeading({ query, banner }: { query: CatalogQuery; banner: ReturnType<typeof catalogBanner> }) {
  return (
    <>
      <nav className="flex min-h-touch flex-wrap items-center gap-2 py-2 text-caption text-muted-foreground wide:min-h-12" aria-label="مسیر صفحه">
        <Link href="/" className="hover:text-foreground">خانه</Link><ChevronLeft size={14} aria-hidden="true" />
        {banner.label ? <>
          <Link href={catalogPath} className="hover:text-foreground">فروشگاه</Link><ChevronLeft size={14} aria-hidden="true" />
          <span aria-current="page" className="font-bold text-foreground">{banner.label}</span>
        </> : <span aria-current="page" className="font-bold text-foreground">فروشگاه</span>}
      </nav>
      {banner.image ? (
        <header className={`relative isolate flex min-h-[156px] items-center overflow-clip rounded-panel border border-border wide:min-h-[188px] xl:min-h-[210px] ${banner.panoramic ? "bg-campaign text-campaign-foreground" : "bg-muted"}`}>
          {banner.panoramic ? <>
            <div className="absolute inset-y-0 end-0 -z-20 w-full wide:w-[76%]">
              <picture>
                <source media="(max-width: 640px)" type="image/avif" srcSet="/images/brand/v2/alpine-mobile.avif" />
                <Image src={banner.image.src} alt={banner.image.alt} fill loading="eager" fetchPriority="high"
                  sizes="(max-width: 640px) 94vw, (max-width: 1440px) 68vw, 975px" className="object-[40%_46%] wide:object-[50%_43%]" />
              </picture>
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden bg-linear-to-r from-transparent from-70% to-campaign wide:block" />
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 [background-image:var(--campaign-gradient)]" />
          </> : (
            <div className="absolute inset-y-0 end-0 -z-10 w-[53%] wide:w-[56%]">
              <Image src={banner.image.src} alt={banner.image.alt} fill loading="eager" fetchPriority="high" sizes="(max-width: 640px) 50vw, (max-width: 1440px) 54vw, 750px" className="object-[50%_31%]" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-l from-muted from-1% via-muted/50 via-25% to-transparent to-65%" />
            </div>
          )}
          <div className="max-w-[65%] border-s-2 border-accent ps-3 pe-2 ms-4 wide:ms-8 wide:ps-5">
            <h1 className="text-[clamp(1.45rem,3.55vw,3.25rem)] leading-[1.22]">{banner.title}</h1>
            <p className="mt-2 max-w-[42ch] text-caption leading-relaxed wide:mt-3 wide:text-label">{banner.description}</p>
          </div>
        </header>
      ) : (
        <header className="rounded-panel border border-border bg-muted px-4 py-4 wide:px-7 wide:py-5">
          <h1 className="text-heading">{banner.title}</h1>
          <p className="mt-1 text-label text-muted-foreground">نتایج برای «<bdi className="wrap-anywhere">{query.q}</bdi>»</p>
          <form action={catalogPath} method="get" className="mt-3 flex max-w-lg items-stretch gap-1.5">
            {catalogQueryEntries({ ...query, q: "", page: 1 }).map(([name, value]) => <input key={`${name}-${value}`} type="hidden" name={name} value={value} />)}
            <input name="q" type="search" defaultValue={query.q} maxLength={100} aria-label="عبارت جست‌وجو"
              className="min-h-touch min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 text-label" />
            <button type="submit" className="action action-primary"><Search size={16} aria-hidden="true" />جست‌وجو</button>
          </form>
        </header>
      )}
    </>
  );
}

function Pagination({ query, result }: { query: CatalogQuery; result: CatalogResult }) {
  const { page, totalPages, hasNextPage, hasPreviousPage } = result;
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)
    .filter((number) => number === 1 || number === totalPages || Math.abs(number - page) <= 1);
  const button = "grid min-h-touch min-w-touch place-items-center rounded-lg border border-border bg-surface text-label hover:border-accent hover:bg-hover";
  const href = (nextPage: number) => catalogHref({ ...query, page: nextPage }, true);

  return (
    <nav className="mt-8 flex flex-wrap items-center justify-center gap-1.5 wide:mt-10" aria-label="صفحه‌بندی محصولات">
      {hasPreviousPage
        ? <Link className={button} href={href(page - 1)} prefetch={false} aria-label="صفحه قبل"><ChevronRight size={17} aria-hidden="true" /></Link>
        : <button type="button" className={button} aria-label="صفحه قبل" disabled><ChevronRight size={17} aria-hidden="true" /></button>}
      {pages.map((number, index) => (
        <span key={number} className="contents">
          {index > 0 && number - pages[index - 1] > 1 && <span aria-hidden="true" className="px-1 text-muted-foreground">…</span>}
          {page === number ? <span className="grid min-h-touch min-w-touch place-items-center rounded-lg bg-primary text-label text-primary-foreground" aria-current="page">{formatNumber(number)}</span>
            : <Link className={button} href={href(number)} prefetch={false} aria-label={`صفحه ${formatNumber(number)}`}>{formatNumber(number)}</Link>}
        </span>
      ))}
      {hasNextPage
        ? <Link className={button} href={href(page + 1)} prefetch={false} aria-label="صفحه بعد"><ChevronLeft size={17} aria-hidden="true" /></Link>
        : <button type="button" className={button} aria-label="صفحه بعد" disabled><ChevronLeft size={17} aria-hidden="true" /></button>}
    </nav>
  );
}

function CatalogEmpty({ query }: { query: CatalogQuery }) {
  const clearHref = catalogHref(clearCatalogFilters(query));
  return (
    <div className="mt-5 grid justify-items-center rounded-panel border border-border bg-surface px-4 pb-8">
      <EmptyState icon={<Search size={29} aria-hidden="true" />} title="محصولی پیدا نشد.">
        فیلترها را تغییر بده یا عبارت دیگری جست‌وجو کن.
      </EmptyState>
      <div className="flex flex-wrap justify-center gap-2">
        {clearHref !== catalogHref(query) && <Link className="action border-control" href={clearHref} prefetch={false} scroll={false}>پاک کردن فیلترها</Link>}
        <Link className="action action-primary" href={catalogPath}>مشاهده همه محصولات<ArrowLeft size={16} aria-hidden="true" /></Link>
      </div>
    </div>
  );
}
