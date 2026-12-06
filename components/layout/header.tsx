import { Truck } from "lucide-react";
import { Logo } from "@/components/ui/primitives";
import { site } from "@/config/site";
import type { ShopInventory } from "@/features/products/service";
import { HeaderNavigation } from "./header-navigation";
import { HeaderActions, MobileMenuButton } from "./header-actions";

export function Header({ inventory }: { inventory: ShopInventory }) {
  return <header id="top">
    <div className="flex min-h-[34px] items-center justify-center gap-2 bg-olive px-[var(--gutter)] py-1 text-caption text-on-olive"><Truck size={15} aria-hidden="true" />{site.announcement}</div>
    <div className="border-b border-border">
      <div className="shell grid min-h-16 grid-cols-[auto_1fr_auto] items-center gap-x-2 wide:grid-cols-[1fr_auto_1fr] lg:min-h-[74px] lg:grid-cols-[auto_1fr_auto] lg:gap-x-[clamp(14px,3vw,48px)]">
        <MobileMenuButton />
        <Logo className="col-start-2 max-wide:justify-self-start max-wide:text-[2.4rem] lg:col-start-auto" />
        <HeaderNavigation />
        <HeaderActions inventory={inventory} />
      </div>
    </div>
  </header>;
}
