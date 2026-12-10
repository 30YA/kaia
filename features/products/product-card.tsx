import Image from "next/image";
import Link from "next/link";
import { productHref } from "./detail/location";
import { ShoppingBag } from "lucide-react";
import { PanelTrigger } from "./panel-trigger";
import { ProductPrice } from "./product-price";
import { WishlistButton } from "../wishlist/wishlist-button";
import { colors } from "./options";
import { isOnSale } from "./pricing";
import type { Product } from "./types";

const homeImageSizes = "(max-width: 767px) 46vw, (max-width: 1023px) 23vw, 330px";
const catalogImageSizes = "(max-width: 767px) 48vw, (max-width: 1023px) 31vw, (max-width: 1279px) 25vw, 260px";

export type ProductCardData = Pick<Product, "id" | "slug" | "name" | "image" | "colors" | "priceToman" | "compareAtPriceToman" | "isNew" | "isBestSeller"> & {
  description?: Product["description"];
  variants: readonly { stock: number }[];
};

function productBadge(product: ProductCardData, home: boolean) {
  if (home) return product.isNew ? "جدید" : undefined;
  if (!product.variants.some(({ stock }) => stock > 0)) return "ناموجود";
  if (isOnSale(product)) return "تخفیف ویژه";
  if (product.isNew) return "جدید";
  return product.isBestSeller ? "پرفروش" : undefined;
}

export function ProductCard({ product, layout = "home", imageSizes }: { product: ProductCardData; layout?: "home" | "catalog" | "list"; imageSizes?: string }) {
  const view = { kind: "product", id: product.id, name: product.name } as const;
  const href = productHref(product.slug);
  const list = layout === "list";
  const home = layout === "home";
  const badge = productBadge(product, home);

  return (
    <article className={`product-card group flex h-full min-w-0 flex-col overflow-clip rounded-panel border border-border bg-surface hover:border-control ${list ? "wide:grid wide:grid-cols-[minmax(120px,180px)_minmax(0,1fr)] wide:gap-5 wide:p-3" : ""}`}>
      <div className={`relative isolate aspect-4/5 overflow-clip bg-muted ${list ? "wide:rounded-lg" : ""}`}>
        <Image className="object-[50%_35%] motion-safe:transition-transform motion-safe:duration-[230ms] motion-safe:group-hover:scale-[1.03] motion-safe:group-focus-within:scale-[1.03]"
          src={product.image.src} alt={product.image.alt} fill sizes={imageSizes ?? (list ? "(max-width: 640px) 48vw, 180px" : home ? homeImageSizes : catalogImageSizes)} />
        <Link href={href} prefetch={false} aria-label={`جزئیات ${product.name}`} className="absolute inset-0 focus-visible:-outline-offset-4" />
        {badge && <span className="pointer-events-none absolute start-2 top-2 rounded-md bg-campaign-button px-2 py-0.5 text-caption font-bold text-campaign-button-foreground">{badge}</span>}
        <WishlistButton id={product.id} name={product.name} className="absolute! end-1.5 top-1.5 rounded-full! bg-image-button text-image-button-text hover:bg-image-button! hover:text-image-accent aria-pressed:text-image-accent wide:end-2 wide:top-2" />
      </div>
      <div className={`flex min-w-0 flex-1 flex-col gap-1 px-2.5 pt-2.5 pb-1.5 wide:px-3 ${list ? "wide:justify-center wide:gap-2 wide:pe-3" : ""}`}>
        <h3 className="text-product leading-[1.4]"><Link href={href} prefetch={false} className="hover:text-accent">{product.name}</Link></h3>
        <ProductPrice product={product} />
        {list && <p className="hidden text-label text-muted-foreground wide:block">{product.description}</p>}
        <div className="mt-auto flex items-center justify-between gap-1">
          <ul className="flex flex-wrap gap-1" aria-label="رنگ‌های محصول">
            {product.colors.map((id) => <li key={id}><span className="block size-3.5 rounded-full border border-control" style={{ backgroundColor: colors[id].hex }} title={colors[id].name}><span className="sr-only">{colors[id].name}</span></span></li>)}
          </ul>
          <PanelTrigger view={view} label={`مشاهده سریع ${product.name}`} icon className="text-accent hover:bg-hover">
            <ShoppingBag size={18} strokeWidth={1.5} aria-hidden="true" />
          </PanelTrigger>
        </div>
      </div>
    </article>
  );
}
