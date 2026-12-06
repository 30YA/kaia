import Image from "next/image";
import { ShoppingBag } from "lucide-react";
import { PanelTrigger } from "./panel-trigger";
import { ProductPrice } from "./product-price";
import { WishlistButton } from "../wishlist/wishlist-button";
import { colors } from "./options";
import { isOnSale } from "./pricing";
import type { Product } from "./types";

const homeImageSizes = "(max-width: 640px) 48vw, (max-width: 1023px) 30vw, (max-width: 1440px) 23vw, 320px";
const catalogImageSizes = "(max-width: 767px) 48vw, (max-width: 1023px) 31vw, (max-width: 1279px) 25vw, 260px";

function productBadge(product: Product, home: boolean) {
  if (home) return product.isNew ? "جدید" : undefined;
  if (!product.variants.some(({ stock }) => stock > 0)) return "ناموجود";
  if (isOnSale(product)) return "تخفیف ویژه";
  if (product.isNew) return "جدید";
  return product.isBestSeller ? "پرفروش" : undefined;
}

export function ProductCard({ product, layout = "home" }: { product: Product; layout?: "home" | "catalog" | "list" }) {
  const view = { kind: "product", id: product.id, name: product.name } as const;
  const list = layout === "list";
  const home = layout === "home";
  const badge = productBadge(product, home);

  return (
    <article className={`product-card group min-w-0 ${list ? "wide:grid wide:grid-cols-[minmax(120px,180px)_minmax(0,1fr)] wide:gap-5 wide:rounded-panel wide:border wide:border-border wide:bg-surface wide:p-3" : ""}`}>
      <div className="relative isolate aspect-4/5 overflow-clip rounded-panel bg-muted">
        <Image className="object-[50%_35%] motion-safe:transition-transform motion-safe:duration-[230ms] motion-safe:group-hover:scale-[1.03] motion-safe:group-focus-within:scale-[1.03]"
          src={product.image.src} alt={product.image.alt} fill sizes={list ? "(max-width: 640px) 48vw, 180px" : home ? homeImageSizes : catalogImageSizes} />
        {!home && <PanelTrigger view={view} label={`باز کردن ${product.name}`} className="absolute inset-0 w-full focus-visible:-outline-offset-4"><span className="sr-only">{product.name}</span></PanelTrigger>}
        {badge && <span className="pointer-events-none absolute start-2 top-2 rounded-full bg-image-button px-[9px] py-[3px] text-caption text-image-button-text">{badge}</span>}
        <WishlistButton id={product.id} name={product.name} className="absolute! end-1.5 top-1.5 bg-image-button text-image-button-text hover:bg-image-button! hover:text-accent aria-pressed:text-image-accent wide:end-2 wide:top-2" />
      </div>
      <div className={list ? "wide:flex wide:flex-col wide:justify-center wide:gap-2 wide:pe-3" : undefined}>
        <div className="flex items-center justify-between gap-1 pt-2">
          <div className="min-w-0">
            <h3 className="text-product leading-[1.4]">{product.name}</h3>
            <ProductPrice product={product} />
          </div>
          <PanelTrigger view={view} label={`مشاهده سریع ${product.name}`} icon className="rounded-[9px]! bg-muted hover:bg-primary! hover:text-primary-foreground">
            <ShoppingBag size={19} aria-hidden="true" />
          </PanelTrigger>
        </div>
        {list && <p className="hidden text-label text-muted-foreground wide:block">{product.description}</p>}
        <ul className="mt-[7px] flex flex-wrap gap-[5px]" aria-label="رنگ‌های محصول">
          {product.colors.map((id) => <li key={id}><span className="block size-4 rounded-full border border-control" style={{ backgroundColor: colors[id].hex }} title={colors[id].name}><span className="sr-only">{colors[id].name}</span></span></li>)}
        </ul>
      </div>
    </article>
  );
}
