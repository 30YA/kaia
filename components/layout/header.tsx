import { Truck } from "lucide-react";
import { Logo } from "@/components/ui/brand";
import { site } from "@/config/site";
import { Suspense } from "react";
import { HeaderNavigation } from "./header-navigation";
import { HeaderActions, MobileMenuButton } from "./header-actions";

export function Header({ productIds }: { productIds: readonly string[] }) {
  return (
    <>
      <div id="top" role="region" aria-label="اطلاعیه فروشگاه" className="flex min-h-7 items-center justify-center gap-2 border-b border-border bg-muted px-[var(--gutter)] py-1 text-caption text-secondary">
        <Truck size={14} aria-hidden="true" />{site.announcement}
      </div>
      <header className="sticky top-0 z-[var(--layer-header)] border-b border-border bg-background" aria-label="سربرگ فروشگاه کایا">
        <div className="shell grid min-h-16 grid-cols-[1fr_auto_1fr] items-center gap-x-1 lg:min-h-[70px] lg:grid-cols-[1fr_auto_1fr] lg:gap-x-5">
          <MobileMenuButton />
          <Logo className="col-start-2 justify-self-center lg:col-start-1 lg:justify-self-start" />
          <HeaderNavigation />
          <Suspense fallback={<div className="h-touch" />}><HeaderActions productIds={productIds} /></Suspense>
        </div>
      </header>
    </>
  );
}
