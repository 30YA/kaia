"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useTransition, type ReactNode } from "react";
import { catalogHref, catalogPageSize, type CatalogQuery } from "./query";

const CatalogNavigationContext = createContext<{
  pending: boolean;
  navigate: (next: CatalogQuery) => void;
} | null>(null);

export function CatalogNavigation({ query, children }: { query: CatalogQuery; children: ReactNode }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function navigate(next: CatalogQuery) {
    const href = catalogHref(next);
    if (href !== catalogHref(query)) startTransition(() => router.push(href, { scroll: false }));
  }

  return <CatalogNavigationContext.Provider value={{ navigate, pending }}>{children}</CatalogNavigationContext.Provider>;
}

export function useCatalogNavigation() {
  const navigation = useContext(CatalogNavigationContext);
  if (!navigation) throw new Error("Missing catalog navigation");
  return navigation;
}

export function CatalogPending({ list, count, children }: { list: boolean; count: number; children: ReactNode }) {
  const { pending } = useCatalogNavigation();
  const display = list ? "grid grid-cols-2 gap-3 wide:grid-cols-1 wide:gap-4" : "grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-4 xl:grid-cols-4 xl:gap-x-5";

  return (
    <div className="relative" aria-busy={pending}>
      {children}
      {pending && <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden bg-background pt-5 ${display}`}>
        {Array.from({ length: count || catalogPageSize }, (_, index) => (
          <div className={list ? "wide:grid wide:grid-cols-[minmax(120px,180px)_minmax(0,1fr)] wide:items-center wide:gap-5" : undefined} key={index}>
            <div className="aspect-4/5 rounded-panel bg-muted motion-safe:animate-pulse" />
            <div><div className="mt-3 h-4 w-2/3 rounded-full bg-muted motion-safe:animate-pulse" /><div className="mt-2 h-3 w-1/2 rounded-full bg-muted motion-safe:animate-pulse" /></div>
          </div>
        ))}
      </div>}
    </div>
  );
}
