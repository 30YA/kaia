"use client";

import { Check, ChevronDown, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useLayoutEffect, useRef, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import { Modal } from "@/components/ui/modal";
import { formatNumber } from "@/lib/format";
import { catalogHref, catalogPath, catalogQueryEntries, clearCatalogFilters, parseCatalogQuery, type CatalogParams, type CatalogQuery } from "./query";
import { useCatalogNavigation } from "./navigation";
import type { CatalogFilterOptions } from "./service";

interface FilterProps {
  query: CatalogQuery;
  options: CatalogFilterOptions;
  activeCount: number;
}

const choice = "grid size-touch place-items-center rounded-lg border border-border text-label hover:border-control peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring";
const checkLabel = "flex min-h-9 cursor-pointer items-center gap-2.5 text-label text-foreground hover:text-accent";
function FilterCheck(props: Pick<InputHTMLAttributes<HTMLInputElement>, "name" | "value" | "defaultChecked">) {
  return (
    <span className="relative grid size-[18px] shrink-0 place-items-center">
      <input type="checkbox" className="peer size-full cursor-pointer appearance-none rounded-sm border border-control bg-background checked:border-primary checked:bg-primary" {...props} />
      <Check size={13} strokeWidth={2.25} aria-hidden="true" className="pointer-events-none absolute hidden text-primary-foreground peer-checked:block" />
    </span>
  );
}

function FilterSection({ name, expanded = true, children }: { name: string; expanded?: boolean; children: ReactNode }) {
  return (
    <details open={expanded} className="group border-b border-border py-2.5">
      <summary className="flex min-h-touch cursor-pointer list-none items-center justify-between gap-2 font-bold [&::-webkit-details-marker]:hidden">
        {name}<ChevronDown size={16} aria-hidden="true" className="text-muted-foreground group-open:rotate-180 motion-safe:transition-transform" />
      </summary>
      <div role="group" aria-label={name} className="pb-2 pt-1">{children}</div>
    </details>
  );
}

function appliedFormQuery(form: HTMLFormElement) {
  const params: CatalogParams = {};
  const data = new FormData(form);
  for (const key of new Set(data.keys())) {
    params[key] = data.getAll(key).filter((value): value is string => typeof value === "string");
  }
  return parseCatalogQuery(params);
}

function FilterForm({ query, options, formId, pending, onApply, children }: FilterProps & {
  formId?: string;
  pending: boolean;
  onApply: (query: CatalogQuery) => void;
  children?: ReactNode;
}) {
  const preserved = catalogQueryEntries({ q: query.q, sort: query.sort, view: query.view });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pending) onApply(appliedFormQuery(event.currentTarget));
  }

  return (
    <form id={formId} action={catalogPath} method="get" onSubmit={submit} aria-busy={pending}>
      {preserved.map(([name, value]) => <input type="hidden" name={name} value={value} key={name} />)}
      <FilterSection name="دسته‌بندی" expanded={!formId || query.category.length > 0}>
        {options.categories.map(({ id, name, count }) => <label className={checkLabel} key={id}>
          <FilterCheck name="category" value={id} defaultChecked={query.category.includes(id)} />
          {name}<span aria-hidden="true" className="ms-auto text-caption text-muted-foreground">{formatNumber(count)}</span>
        </label>)}
      </FilterSection>
      <FilterSection name="مجموعه" expanded={!formId || query.collection.length > 0}>
        {options.collections.map(({ id, name, count }) => <label className={checkLabel} key={id}>
          <FilterCheck name="collection" value={id} defaultChecked={query.collection.includes(id)} />
          {name}<span aria-hidden="true" className="ms-auto text-caption text-muted-foreground">{formatNumber(count)}</span>
        </label>)}
      </FilterSection>
      <FilterSection name="رنگ">
        <div className="-mx-1 flex flex-wrap gap-0.5">
          {options.colors.map(({ id, name, hex }) => <label className="relative grid size-9 cursor-pointer place-items-center" key={id} title={name}>
            <input className="peer absolute inset-0 z-10 size-full cursor-pointer opacity-0" type="checkbox" name="color" value={id} defaultChecked={query.color.includes(id)} />
            <span className="size-6 rounded-full border border-control peer-checked:ring-2 peer-checked:ring-primary peer-checked:ring-offset-2 peer-checked:ring-offset-surface peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ring" style={{ backgroundColor: hex }} />
            <Check aria-hidden="true" size={14} className="pointer-events-none absolute hidden text-paper mix-blend-difference peer-checked:block" />
            <span className="sr-only">{name}</span>
          </label>)}
        </div>
      </FilterSection>
      <FilterSection name="سایز">
        <div className="flex flex-row-reverse flex-wrap justify-end gap-1">
          {options.sizes.map((size) => <label className="relative cursor-pointer" key={size}>
            <input className="peer absolute inset-0 z-10 size-full cursor-pointer opacity-0" type="checkbox" name="size" value={size} defaultChecked={query.size.includes(size)} aria-label={`سایز ${size}`} />
            <span className={choice} lang="en">{size}</span>
          </label>)}
        </div>
      </FilterSection>
      <FilterSection name="بازه قیمت">
        <PriceRange query={query} options={options} />
      </FilterSection>
      <div role="group" aria-label="موجودی و تخفیف" className="pt-2">
        <label className={checkLabel}><FilterCheck name="inStock" value="1" defaultChecked={query.inStock} />فقط کالاهای موجود</label>
        <label className={checkLabel}><FilterCheck name="onSale" value="1" defaultChecked={query.onSale} />فقط تخفیف‌دارها</label>
      </div>
      {children}
    </form>
  );
}

function PriceRange({ query, options }: Pick<FilterProps, "query" | "options">) {
  const { minPrice, maxPrice } = options;
  return (
    <>
      <div className="grid grid-cols-2 gap-2 text-caption text-secondary">
        <PriceField label="از قیمت" name="minPrice" price={query.minPrice} min={minPrice} max={maxPrice} />
        <PriceField label="تا قیمت" name="maxPrice" price={query.maxPrice} min={minPrice} max={maxPrice} />
      </div>
      <p className="mt-2 text-caption text-muted-foreground">تومان · {formatNumber(minPrice)} تا {formatNumber(maxPrice)}</p>
    </>
  );
}

function PriceField({ label, name, price, min, max }: { label: string; name: "minPrice" | "maxPrice"; price?: number; min: number; max: number }) {
  const [value, setValue] = useState(price === undefined ? "" : formatNumber(price));
  const placeholder = name === "minPrice" ? min : max;
  const parsed = parseCatalogQuery({ [name]: value })[name] ?? placeholder;
  const priceStep = 1000;
  const clamped = Math.min(max, Math.max(min, parsed));
  const thumb = min + Math.min(Math.floor((max - min) / priceStep), Math.round((clamped - min) / priceStep)) * priceStep;

  return (
    <div className="grid min-w-0 gap-1">
      <label className="grid min-w-0 gap-1">
        {label}
        <input name={name} inputMode="numeric" autoComplete="off" maxLength={24} value={value}
          onChange={(event) => setValue(event.target.value)} placeholder={formatNumber(placeholder)}
          className="min-h-touch w-full rounded-lg border border-border bg-background px-2 text-label text-foreground placeholder:text-muted-foreground" />
      </label>
      {min < max && <input type="range" min={min} max={max} step={priceStep} value={thumb}
        aria-label={`تنظیم ${label}`} aria-valuetext={`${formatNumber(thumb)} تومان`}
        className="h-8 w-full min-w-0 cursor-pointer accent-primary [@media(scripting:none)]:hidden"
        onChange={(event) => setValue(formatNumber(event.target.valueAsNumber))} />}
    </div>
  );
}

function ApplyFilters({ pending, formId }: { pending: boolean; formId?: string }) {
  return <button className="action action-primary w-full" type="submit" form={formId} disabled={pending}>
    <SlidersHorizontal size={17} aria-hidden="true" />{pending ? "در حال اعمال…" : "اعمال فیلترها"}
  </button>;
}

const clearClass = "inline-flex min-h-touch items-center text-label text-muted-foreground underline-offset-4 hover:text-foreground hover:underline";

export function DesktopFilters(props: FilterProps) {
  const { query, activeCount } = props;
  const { navigate, pending } = useCatalogNavigation();

  return (
    <aside aria-labelledby="desktop-filters-title" className="hidden self-start rounded-panel border border-border bg-surface lg:block [@media(scripting:none)]:block">
      <div className="flex min-h-14 items-center justify-between gap-2 rounded-t-panel border-b border-border bg-muted px-4">
        <h2 id="desktop-filters-title" className="flex items-center gap-2 text-base"><SlidersHorizontal size={17} aria-hidden="true" />فیلترها</h2>
        {activeCount > 0 && <Link className={clearClass} href={catalogHref(clearCatalogFilters(query))} scroll={false} prefetch={false}>پاک کردن همه</Link>}
      </div>
      <div className="p-4 pt-0">
        <FilterForm key={catalogHref(query)} {...props} pending={pending} onApply={navigate}>
          <div className="mt-4"><ApplyFilters pending={pending} /></div>
        </FilterForm>
      </div>
    </aside>
  );
}

export function MobileFilters(props: FilterProps) {
  const { query, activeCount } = props;
  const { navigate, pending } = useCatalogNavigation();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);

  useLayoutEffect(() => {
    if (!open && restoreFocus.current) {
      trigger.current?.focus({ preventScroll: true });
      restoreFocus.current = false;
    }
  }, [open]);

  function close() {
    restoreFocus.current = true;
    setOpen(false);
  }

  function apply(next: CatalogQuery) {
    navigate(next);
    close();
  }

  return (
    <>
      <button ref={trigger} type="button" aria-haspopup="dialog" aria-expanded={open} aria-busy={pending}
        aria-label={activeCount ? `فیلترها، ${formatNumber(activeCount)} فیلتر فعال` : "فیلترها"}
        onClick={() => setOpen(true)} className="inline-flex min-h-touch shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-label font-bold lg:hidden [@media(scripting:none)]:hidden">
        <SlidersHorizontal size={17} aria-hidden="true" />
        {pending ? "در حال اعمال…" : "فیلترها"}
        {activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-primary text-caption text-primary-foreground">{formatNumber(activeCount)}</span>}
      </button>
      {open && <Modal title="فیلترها" mode="sheet" viewKey="catalog-filters" onClose={close} footer={
        <div className="grid gap-1">
          <ApplyFilters pending={pending} formId="mobile-catalog-filters" />
          <Link className={`${clearClass} justify-center`} href={catalogHref(clearCatalogFilters(query))} scroll={false} prefetch={false} onClick={close}>پاک کردن همه فیلترها</Link>
        </div>
      }>
        <FilterForm key={catalogHref(query)} {...props} formId="mobile-catalog-filters" pending={pending} onApply={apply} />
      </Modal>}
    </>
  );
}
