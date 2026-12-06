import { formatNumber, formatPrice } from "@/lib/format";
import { isOnSale } from "./pricing";
import type { Product } from "./types";

export function ProductPrice({ product }: { product: Pick<Product, "priceToman" | "compareAtPriceToman"> }) {
  return <span className="flex flex-wrap items-baseline gap-x-[5px] gap-y-1.5 text-label wide:gap-x-[9px] wide:text-money">
    <strong className="whitespace-nowrap">{formatNumber(product.priceToman)} <span className="text-caption text-muted-foreground">تومان</span></strong>
    {product.compareAtPriceToman !== undefined && isOnSale(product) && <del className="text-caption text-muted-foreground" aria-label={`قیمت قبلی ${formatPrice(product.compareAtPriceToman)}`}>{formatNumber(product.compareAtPriceToman)}</del>}
  </span>;
}
