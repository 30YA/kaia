"use client";

import { useEffect, type ReactNode } from "react";
import { AuthSessionProvider } from "@/features/auth/session-provider";
import { cartStorageKey } from "@/features/cart/persistence";
import { refreshCartFromStorage } from "@/features/cart/store";
import { ThemeProvider } from "next-themes";

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    function syncCart(event: StorageEvent) {
      if (event.storageArea === localStorage && (event.key === cartStorageKey || event.key === null)) void refreshCartFromStorage();
    }
    window.addEventListener("storage", syncCart);
    return () => window.removeEventListener("storage", syncCart);
  }, []);

  return <ThemeProvider attribute="data-theme" defaultTheme="dark" enableSystem storageKey="kaia-theme" disableTransitionOnChange><AuthSessionProvider>{children}</AuthSessionProvider></ThemeProvider>;
}
