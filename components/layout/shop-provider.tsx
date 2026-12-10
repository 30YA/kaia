"use client";

import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { helpContent } from "@/config/site";
import { toastRegion } from "@/components/ui/toast";
import { Modal } from "@/components/ui/modal";
import { ShopContext, type ShopView } from "@/features/products/panel-trigger";
import { MobileMenu } from "./mobile-menu";

const ShopProductPanel = lazy(() => import("./shop-product-panel").then(({ ShopProductPanel }) => ({ default: ShopProductPanel })));

const panelTitles = {
  cart: "سبد خرید",
  wishlist: "علاقه‌مندی‌ها",
  search: "جست‌وجوی محصولات",
};

function panelFor(view: ShopView) {
  switch (view.kind) {
    case "menu": return { title: "منوی کایا", content: <MobileMenu /> };
    case "help": {
      const { title, body } = helpContent[view.topic];
      return { title, content: <p className="text-muted-foreground">{body}</p> };
    }
    default:
      return {
        title: view.kind === "product" ? view.name : panelTitles[view.kind],
        content: <ShopProductPanel view={view} />,
      };
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<ShopView | null>(null);
  const [notice, setNotice] = useState<{ message: string }>();
  const trigger = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    if (view || !trigger.current) return;
    const target = trigger.current.isConnected ? trigger.current : document.getElementById("content");
    target?.focus({ preventScroll: true });
    trigger.current = null;
  }, [view]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(undefined), 3500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  function open(next: ShopView, source?: HTMLElement) {
    if (!view) trigger.current = source ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setView(next);
  }

  const panel = view ? panelFor(view) : null;
  const isDrawer = view?.kind === "menu" || view?.kind === "cart" || view?.kind === "wishlist";
  const close = () => setView(null);
  const feedback = notice && <span className="flex max-w-full items-center gap-2 rounded-full border border-border bg-surface px-4 py-2.5 text-label text-success shadow-panel [&>svg]:shrink-0"><Check size={18} aria-hidden="true" />{notice.message}</span>;

  return (
    <ShopContext.Provider value={{ open, close, announce: (message) => setNotice({ message }) }}>
      {children}
      <div data-shop-toast className={`${toastRegion} cart-mobile:[body:has([data-cart-mobile-bar])_&]:bottom-[calc(105px+env(safe-area-inset-bottom))]`} role="status">{!panel && feedback}</div>
      {view && panel && (
        <Modal title={panel.title} viewKey={panel.title} mode={isDrawer ? "drawer" : "dialog"} onClose={close} feedback={feedback}>
          <Suspense fallback={<p role="status">در حال بارگذاری…</p>}>{panel.content}</Suspense>
        </Modal>
      )}
    </ShopContext.Provider>
  );
}
