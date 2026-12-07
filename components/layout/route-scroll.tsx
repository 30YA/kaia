"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

export function RouteScroll() {
  const pathname = usePathname();
  const previousPath = useRef(pathname);
  const historyDestination = useRef<string | null>(null);

  useLayoutEffect(() => {
    function recordHistoryDestination() {
      historyDestination.current = window.location.pathname;
    }

    window.addEventListener("popstate", recordHistoryDestination);
    return () => window.removeEventListener("popstate", recordHistoryDestination);
  }, []);

  useLayoutEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;

    const restoringHistory = historyDestination.current === window.location.pathname;
    historyDestination.current = null;
    if (!restoringHistory && !window.location.hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [pathname]);

  return null;
}
