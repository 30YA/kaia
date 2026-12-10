"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Heart, Mail } from "lucide-react";
import { MobileAccount } from "@/features/auth/account-actions";
import { navigation } from "@/config/site";
import { PanelTrigger, useShop } from "@/features/products/panel-trigger";
import { ThemePreferences, ThemeToggle } from "@/features/theme/theme-toggle";
import { useWishlist } from "@/features/wishlist/store";
import { formatNumber } from "@/lib/format";

export function MobileMenu() {
  const { close } = useShop();
  const pathname = usePathname();
  const saved = useWishlist(({ ids }) => ids.length);

  return (
    <div>
    <nav className="grid [&>*]:flex [&>*]:min-h-[52px] [&>*]:items-center [&>*]:justify-between [&>*]:gap-2 [&>*]:border-b [&>*]:border-border [&>*]:text-start [&>*:hover]:text-accent [&>[aria-current]]:text-accent" aria-label="منوی موبایل">
      {navigation.map(({ href, label }) => href.startsWith("/#")
        ? <a key={href} href={href} onClick={close} aria-current={pathname === "/" ? "page" : undefined}>{label}<ArrowLeft size={17} aria-hidden="true" /></a>
        : <Link key={href} href={href} onClick={close} prefetch={false} aria-current={pathname === href ? "page" : pathname.startsWith(`${href}/`) ? "location" : undefined}>{label}<ArrowLeft size={17} aria-hidden="true" /></Link>)}
      <PanelTrigger view={{ kind: "wishlist" }} label="علاقه‌مندی‌ها"><span className="flex items-center gap-2"><Heart size={20} aria-hidden="true" />علاقه‌مندی‌ها</span>{saved > 0 && formatNumber(saved)}</PanelTrigger>
      <MobileAccount close={close} />
      <PanelTrigger view={{ kind: "help", topic: "contact" }} label="ارتباط با ما"><span className="flex items-center gap-2"><Mail size={20} aria-hidden="true" />ارتباط با ما</span></PanelTrigger>
    </nav>
    <div className="mt-4 flex items-center justify-between gap-2 rounded-panel border border-border bg-muted p-2 ps-4"><ThemePreferences /><ThemeToggle /></div>
    </div>
  );
}
