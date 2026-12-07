"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelTrigger } from "@/features/products/panel-trigger";
import { navigation } from "@/config/site";
import { catalogPath } from "@/features/products/catalog/query";

export function HeaderNavigation() {
  const pathname = usePathname();
  return (
    <nav className="hidden items-center justify-center gap-[clamp(10px,1.8vw,32px)] lg:flex" aria-label="منوی اصلی">
      {navigation.filter(({ href }) => !href.includes("?category=")).map(({ href, label }) => {
        const current = (pathname === "/" && href === "/#top") || (pathname === catalogPath && href === catalogPath);
        const currentSection = href === catalogPath && pathname.startsWith(`${catalogPath}/`);
        const className = "relative grid min-h-touch items-center whitespace-nowrap text-label hover:text-accent current:text-accent current:after:absolute current:after:inset-x-0 current:after:bottom-[3px] current:after:h-px current:after:bg-current";
        const props = { href, className, "aria-current": current ? "page" as const : currentSection ? "location" as const : undefined };
        return href.startsWith("/#")
          ? <a {...props} key={href}>{label}</a>
          : <Link {...props} key={href} prefetch={false}>{label}</Link>;
      })}
      <PanelTrigger className="min-h-touch whitespace-nowrap text-label hover:text-accent" view={{ kind: "help", topic: "contact" }} label="ارتباط با ما" />
    </nav>
  );
}
