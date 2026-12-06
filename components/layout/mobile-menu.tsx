"use client";

import Link from "next/link";
import { ArrowLeft, Heart, UserRound } from "lucide-react";
import { navigation } from "@/config/site";
import { PanelTrigger, useShop } from "@/features/products/panel-trigger";
import { useWishlist } from "@/features/wishlist/store";
import { formatNumber } from "@/lib/format";

export function MobileMenu() {
  const { close } = useShop();
  const saved = useWishlist(({ ids }) => ids.length);

  return (
    <nav className="grid [&>*]:flex [&>*]:min-h-[52px] [&>*]:items-center [&>*]:justify-between [&>*]:gap-2 [&>*]:border-b [&>*]:border-border [&>*]:text-start [&>*:hover]:text-accent" aria-label="منوی موبایل">
      {navigation.map(({ href, label }) => href.startsWith("/#")
        ? <a key={href} href={href} onClick={close}>{label}<ArrowLeft size={17} aria-hidden="true" /></a>
        : <Link key={href} href={href} onClick={close} prefetch={false}>{label}<ArrowLeft size={17} aria-hidden="true" /></Link>)}
      <PanelTrigger view={{ kind: "wishlist" }} label="علاقه‌مندی‌ها"><span className="flex items-center gap-2"><Heart size={20} aria-hidden="true" />علاقه‌مندی‌ها</span>{saved > 0 && formatNumber(saved)}</PanelTrigger>
      <PanelTrigger view={{ kind: "help", topic: "account" }} label="حساب کاربری"><span className="flex items-center gap-2"><UserRound size={20} aria-hidden="true" />حساب کاربری</span></PanelTrigger>
    </nav>
  );
}
