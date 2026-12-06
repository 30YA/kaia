"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

export function CatalogFilters({ filters }: { filters: readonly { id: string; name: string; href: string }[] }) {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => "");
  const current = filters.some(({ id }) => id === hash) ? hash : "products";

  return (
    <nav className="catalog-filters mb-4 flex flex-wrap gap-1 wide:gap-1.5" aria-label="فیلتر محصولات">
      {filters.map(({ id, name, href }) => {
        const className = "grid min-h-touch items-center whitespace-nowrap rounded-full border border-border px-[9px] py-1 text-caption hover:border-control current:border-primary current:bg-primary current:text-primary-foreground wide:px-[13px] wide:text-label";
        const props = { href, className, "data-filter": id, "aria-current": current === id ? "true" as const : undefined };
        return href.startsWith("#")
          ? <a {...props} key={id}>{name}</a>
          : <Link {...props} key={id} prefetch={false}>{name}</Link>;
      })}
    </nav>
  );
}
