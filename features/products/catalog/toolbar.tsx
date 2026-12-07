"use client";

import { ChevronDown, LayoutGrid, List } from "lucide-react";
import Link from "next/link";
import { formatNumber } from "@/lib/format";
import { MobileFilters } from "./filter-form";
import { useCatalogNavigation } from "./navigation";
import { catalogHref, catalogPath, catalogQueryEntries, parseCatalogQuery, sortOptions, type CatalogQuery } from "./query";
import type { CatalogFilterOptions } from "./service";

export function CatalogToolbar({ query, total, activeCount, options }: {
  query: CatalogQuery;
  total: number;
  activeCount: number;
  options: CatalogFilterOptions;
}) {
  const { navigate, pending } = useCatalogNavigation();
  const fields = catalogQueryEntries({ ...query, sort: "default", page: 1 });

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-panel border border-border bg-surface px-2.5 py-2 wide:gap-x-5 wide:px-3.5">
      <MobileFilters query={query} options={options} activeCount={activeCount} />
      <p className="order-last w-full text-label text-muted-foreground wide:order-none wide:w-auto" role="status" aria-atomic="true">
        {pending ? "در حال به‌روزرسانی…" : <><strong className="text-foreground">{formatNumber(total)}</strong> محصول</>}
      </p>
      <div className="flex min-w-0 items-center gap-2 wide:ms-auto">
        <form action={catalogPath} method="get" className="flex min-w-0 items-center gap-1">
          {fields.map(([name, value]) => <input type="hidden" name={name} value={value} key={`${name}-${value}`} />)}
          <label className="relative flex min-w-0 items-center rounded-lg border border-border bg-surface">
            <span className="pointer-events-none absolute start-3 hidden text-caption text-muted-foreground xl:block" aria-hidden="true">مرتب‌سازی:</span>
            <select aria-label="مرتب‌سازی" name="sort" disabled={pending} value={query.sort} onChange={(event) => {
              const { sort } = parseCatalogQuery({ sort: event.target.value });
              navigate({ ...query, sort, page: 1 });
            }} className="min-h-touch min-w-0 cursor-pointer appearance-none rounded-lg bg-transparent ps-2.5 pe-8 text-caption wide:text-label xl:ps-[84px]">
              {sortOptions.map(({ id, label }) => <option className="bg-surface text-foreground" key={id} value={id}>{label}</option>)}
            </select>
            <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute end-2.5 text-muted-foreground" />
          </label>
          <noscript><button className="action" type="submit">اعمال</button></noscript>
        </form>
        <div className="hidden overflow-visible rounded-lg border border-border bg-surface wide:flex" role="group" aria-label="نوع نمایش محصولات">
          <ViewLink query={query} view="grid" label="نمایش شبکه‌ای"><LayoutGrid size={18} aria-hidden="true" /></ViewLink>
          <ViewLink query={query} view="list" label="نمایش لیستی"><List size={20} aria-hidden="true" /></ViewLink>
        </div>
      </div>
    </div>
  );
}

function ViewLink({ query, view, label, children }: { query: CatalogQuery; view: CatalogQuery["view"]; label: string; children: React.ReactNode }) {
  return <Link href={catalogHref({ ...query, view })} aria-label={label} aria-current={query.view === view ? "true" : undefined} title={label}
    prefetch={false} scroll={false} className="grid size-touch place-items-center rounded-lg text-muted-foreground hover:text-foreground current:bg-muted current:text-accent">
    {children}
  </Link>;
}
