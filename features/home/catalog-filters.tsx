"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

export function CatalogFilters({ filters }: { filters: readonly { id: string; name: string; href: string }[] }) {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => "");
  const current = filters.some(({ id }) => id === hash) ? hash : "new";

  return (
    <nav className="catalog-filters mt-5 flex gap-1.5 overflow-x-auto pb-2 wide:flex-wrap" aria-label="فیلتر محصولات">
      {filters.map(({ id, name, href }) => {
        const className = "grid min-h-touch items-center whitespace-nowrap rounded-lg border border-border px-3 py-1 text-caption focus-visible:-outline-offset-2 hover:border-control current:border-primary current:bg-primary current:text-primary-foreground wide:px-[13px] wide:text-label";
        const props = { href, className, "data-filter": id, "aria-current": current === id ? "true" as const : undefined };
        return href.startsWith("#")
          ? <a {...props} key={id}>{name}</a>
          : <Link {...props} key={id} prefetch={false}>{name}</Link>;
      })}
    </nav>
  );
}
