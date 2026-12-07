"use client";

import { ArrowLeft, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { catalogHref, catalogPath, cleanSearchTerm } from "../products/catalog/query";
import { useShop } from "../products/panel-trigger";
import { EmptyState } from "@/components/ui/primitives";
import { searchProducts } from "./search";
import { ProductResult } from "../products/product-result";
import type { Product } from "../products/types";

export function SearchPanel({ products }: { products: readonly Product[] }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { close } = useShop();
  const search = cleanSearchTerm(query);
  const typed = Boolean(search);
  const href = catalogHref({ q: search });
  const results = (typed ? searchProducts(products, search) : products.filter((product) => product.isFeatured)).slice(0, 5);

  useLayoutEffect(() => { inputRef.current?.focus({ preventScroll: true }); }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    close();
    router.push(href);
  }

  return (
    <>
      <form action={catalogPath} onSubmit={submit}><label className="flex items-center gap-2.5 rounded-panel border border-control bg-muted px-3 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring [&>svg]:shrink-0">
        <Search size={20} className="text-accent" aria-hidden="true" />
        <span className="sr-only">نام محصول یا دسته‌بندی</span>
        <input className="min-h-12 w-full min-w-0 bg-transparent outline-none focus-visible:outline-none" type="search" ref={inputRef} name="q" maxLength={100} data-initial-focus placeholder="نام محصول یا دسته‌بندی…" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label></form>
      <p className="pt-2.5 pb-1.5 text-label text-muted-foreground" aria-live="polite">{typed ? results.length ? "نتایج جست‌وجو" : "" : "محصولات پیشنهادی"}</p>
      {results.length ? <ul className="grid gap-2 [&>li]:min-w-0 [&>li]:rounded-panel [&>li]:border [&>li]:border-border">{results.map((product) => <li key={product.id}><ProductResult product={product} /></li>)}</ul> : <EmptyState icon={<Search size={28} />} title="محصولی پیدا نشد">نام دیگری مانند «موج» یا «هودی» را جست‌وجو کن.</EmptyState>}
      <Link href={href} onClick={close} prefetch={false} className="action action-primary mt-3 self-start">{typed ? "مشاهده همه نتایج" : "مشاهده همه محصولات"}<ArrowLeft size={16} aria-hidden="true" /></Link>
    </>
  );
}
