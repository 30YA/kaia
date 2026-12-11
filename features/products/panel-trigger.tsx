"use client";

import { createContext, useContext, type ReactNode } from "react";
import { IconButton } from "@/components/ui/primitives";

export type ShopView =
  | { kind: "cart" } | { kind: "wishlist" } | { kind: "search" } | { kind: "menu" }
  | { kind: "product"; id: string; name: string };

interface ShopActions {
  open: (view: ShopView, source?: HTMLElement) => void;
  close: () => void;
  announce: (message: string) => void;
}

export const ShopContext = createContext<ShopActions | null>(null);

export function useShop() {
  const actions = useContext(ShopContext);
  if (!actions) throw new Error("Missing shop provider");
  return actions;
}

export function PanelTrigger({ view, label, children, className, icon }: {
  view: ShopView;
  label: string;
  children?: ReactNode;
  className?: string;
  icon?: boolean;
}) {
  const { open } = useShop();
  if (icon) return <IconButton label={label} className={className} aria-haspopup="dialog" onClick={(event) => open(view, event.currentTarget)}>{children}</IconButton>;
  return <button type="button" className={className} aria-label={label} aria-haspopup="dialog" onClick={(event) => open(view, event.currentTarget)}>{children ?? label}</button>;
}
