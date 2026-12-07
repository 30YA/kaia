"use client";

import Image from "next/image";
import Link from "next/link";
import { productHref } from "../products/detail/location";
import { variantPrice } from "../products/pricing";
import { colorImages } from "../products/selection";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { EmptyState, IconButton } from "@/components/ui/primitives";
import { formatNumber, formatPrice } from "@/lib/format";
import { colors } from "../products/options";
import { useShop } from "../products/panel-trigger";
import type { Product } from "../products/types";
import { cartTotals, resolveCart } from "./model";
import { useCart } from "./store";

export function CartPanel({ products }: { products: readonly Product[] }) {
  const rawItems = useCart((store) => store.items);
  const update = useCart((store) => store.update);
  const remove = useCart((store) => store.remove);
  const { close, announce } = useShop();
  const items = resolveCart(rawItems, products);
  const { count, totalToman } = cartTotals(items);

  if (!count) return <><EmptyState icon={<ShoppingBag size={30} />} title="سبد خرید خالی است">طرح دلخواهت را پیدا کن و به سبد اضافه کن.</EmptyState><button className="action action-primary w-full" type="button" onClick={close}>ادامه خرید</button></>;

  return (
    <>
      <ul className="grid gap-2 [&>li]:min-w-0">
        {items.map((item) => {
          const { product, variant, quantity } = item;
          const href = productHref(product.slug);
          const photo = colorImages(product, variant.color)[0];
          return <li className="cart-entry grid grid-cols-[auto_minmax(0,1fr)_auto] gap-2 rounded-panel border border-border bg-muted p-2.5" key={variant.id}>
            {photo ? <Link href={href} onNavigate={close} prefetch={false} aria-label={`جزئیات ${product.name}`}><Image className="h-[88px] w-[72px] rounded-md" src={photo.src} alt="" width={76} height={90} /></Link> : <span aria-hidden="true" className="w-[72px] rounded-md border border-border" />}
            <div className="[&>:is(p,strong)]:text-label [&>p]:text-muted-foreground">
              <strong><Link href={href} onNavigate={close} prefetch={false} className="hover:text-accent">{product.name}</Link></strong>
              <p>{colors[variant.color].name} · <bdi>{variant.size}</bdi></p>
              <strong>{formatPrice(variantPrice(product, variant).priceToman * quantity)}</strong>
              <div className="mt-[5px] flex w-fit items-center rounded-lg border border-control bg-surface">
                <IconButton label={`کاهش تعداد ${product.name}`} disabled={quantity <= 1} onClick={() => { update(product, variant.id, -1); announce(`تعداد ${product.name}: ${formatNumber(quantity - 1)}`); }}><Minus size={16} aria-hidden="true" /></IconButton>
                <span className="min-w-[22px] text-center" aria-label="تعداد">{formatNumber(quantity)}</span>
                <IconButton label={`افزایش تعداد ${product.name}`} disabled={quantity >= variant.stock} onClick={() => { update(product, variant.id, 1); announce(`تعداد ${product.name}: ${formatNumber(quantity + 1)}`); }}><Plus size={16} aria-hidden="true" /></IconButton>
              </div>
            </div>
            <IconButton label={`حذف ${product.name} از سبد`} onClick={() => { remove(variant.id); announce(`${product.name} از سبد حذف شد.`); }}><Trash2 size={18} aria-hidden="true" /></IconButton>
          </li>;
        })}
      </ul>
      <div className="cart-summary mt-5 grid gap-3 rounded-panel border border-border bg-muted p-4 [&>p]:flex [&>p]:justify-between [&>p]:gap-2.5">
        <p><span>تعداد کالاها</span><strong>{formatNumber(count)}</strong></p>
        <p className="border-t border-border pt-3"><span>جمع سبد خرید</span><strong className="text-accent">{formatPrice(totalToman)}</strong></p>
        <small className="text-muted-foreground">سبد خرید نمایشی است. ثبت سفارش و پرداخت در دسترس نیست.</small>
        <button className="action action-primary w-full" type="button" onClick={close}>ادامه خرید</button>
      </div>
    </>
  );
}
