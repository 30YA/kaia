"use client";

import { Heart, Menu, Search, ShoppingBag, UserRound } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { cartQuantity } from "@/features/cart/model";
import { useCart } from "@/features/cart/store";
import { PanelTrigger } from "@/features/products/panel-trigger";
import type { ShopInventory } from "@/features/products/service";
import { ThemePreferences, ThemeToggle } from "@/features/theme/theme-toggle";
import { useWishlist } from "@/features/wishlist/store";

const counterClass = "absolute end-0 top-0.5 grid h-[17px] min-w-[17px] place-items-center rounded-full border border-background bg-primary px-[3px] text-[10px]/none text-primary-foreground";

export function MobileMenuButton() {
  return <PanelTrigger label="باز کردن منو" view={{ kind: "menu" }} className="justify-self-start lg:hidden" icon><Menu size={23} aria-hidden="true" /></PanelTrigger>;
}

export function HeaderActions({ inventory }: { inventory: ShopInventory }) {
  const items = useCart((store) => store.items);
  const ids = useWishlist((store) => store.ids);
  const count = items.reduce((total, item) => {
    const product = inventory.find(({ id }) => id === item.productId);
    return total + cartQuantity(item.quantity, product?.variants[item.variantId]);
  }, 0);
  const saved = inventory.filter(({ id }) => ids.includes(id)).length;

  return (
    <div className="flex min-w-0 items-center justify-self-end">
      <PanelTrigger label="جست‌وجوی محصولات" view={{ kind: "search" }} className="hidden min-h-touch items-center justify-center gap-[9px] rounded-lg border border-border bg-surface px-3.5 text-caption text-muted-foreground hover:bg-muted lg:flex max-[1350px]:w-touch max-[1350px]:border-0 max-[1350px]:px-0 min-[1350px]:me-1.5" >
        <Search size={18} aria-hidden="true" /><span className="max-[1350px]:hidden">جست‌وجوی محصولات</span>
      </PanelTrigger>
      <PanelTrigger label="جست‌وجو" view={{ kind: "search" }} className="lg:hidden" icon><Search size={21} aria-hidden="true" /></PanelTrigger>
      <div className="hidden items-center rounded-lg border border-border lg:flex [&>button]:rounded-e-none [&>label]:rounded-s-none"><ThemeToggle /><ThemePreferences compact /></div>
      <PanelTrigger label="حساب کاربری" view={{ kind: "help", topic: "account" }} className="max-lg:hidden" icon><UserRound size={21} aria-hidden="true" /></PanelTrigger>
      <PanelTrigger label={saved ? `علاقه‌مندی‌ها، ${formatNumber(saved)} محصول` : "علاقه‌مندی‌ها"} view={{ kind: "wishlist" }} className="max-lg:hidden" icon>
        <Heart size={21} aria-hidden="true" />{saved > 0 && <span className={counterClass} aria-hidden="true">{formatNumber(saved)}</span>}
      </PanelTrigger>
      <PanelTrigger label={count ? `سبد خرید، ${formatNumber(count)} کالا` : "سبد خرید"} view={{ kind: "cart" }} icon>
        <ShoppingBag size={21} aria-hidden="true" /><span className={counterClass} aria-hidden="true">{formatNumber(count)}</span>
      </PanelTrigger>
    </div>
  );
}
