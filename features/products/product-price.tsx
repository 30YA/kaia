import { formatNumber, formatPrice } from "@/lib/format";
import { isOnSale } from "./pricing";
import type { Product } from "./types";

export function ProductPrice({ product, prominent = false }: { product: Pick<Product, "priceToman" | "compareAtPriceToman">; prominent?: boolean }) {
  return <span className={`flex flex-wrap items-baseline gap-x-[5px] gap-y-1.5 wide:gap-x-[9px] ${prominent ? "text-inherit" : "text-label wide:text-money"}`}>
    <strong className="whitespace-nowrap text-accent">{formatNumber(product.priceToman)} <span className="text-caption text-muted-foreground">تومان</span></strong>
    {product.compareAtPriceToman !== undefined && isOnSale(product) && <del className="text-caption text-muted-foreground" aria-label={`قیمت قبلی ${formatPrice(product.compareAtPriceToman)}`}>{formatNumber(product.compareAtPriceToman)}</del>}
  </span>;
}
