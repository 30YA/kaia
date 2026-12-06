"use client";

import Image from "next/image";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { IconButton } from "@/components/ui/primitives";
import { formatNumber } from "@/lib/format";
import type { ColorId, Product, ProductSize } from "./types";
import { colors } from "./options";
import { ProductPrice } from "./product-price";
import { useCart } from "../cart/store";
import { useShop } from "./panel-trigger";
import { WishlistButton } from "../wishlist/wishlist-button";

const variantChoice = "relative grid size-touch cursor-pointer place-items-center rounded-lg border border-control has-checked:border-2 has-checked:border-foreground has-checked:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-disabled:cursor-default has-disabled:opacity-45";
const variantInput = "absolute inset-0 size-full cursor-[inherit] opacity-0";

export function QuickView({ product }: { product: Product }) {
  const availableColors = new Set(product.variants.filter(({ stock }) => stock > 0).map(({ color }) => color));
  const [color, setColor] = useState<ColorId>(() => product.colors.find((id) => availableColors.has(id)) ?? product.colors[0]);
  const [size, setSize] = useState<ProductSize>();
  const [requested, setRequested] = useState(1);
  const variant = product.variants.find((entry) => entry.color === color && entry.size === size);
  const inCart = useCart(({ items }) => items.find(({ variantId }) => variantId === variant?.id)?.quantity ?? 0);
  const update = useCart((store) => store.update);
  const { announce, open } = useShop();
  const remaining = Math.max(0, (variant?.stock ?? 0) - inCart);
  const quantity = Math.min(requested, Math.max(1, remaining));

  function addProduct() {
    if (!variant || remaining < quantity) return;
    if (update({ productId: product.id, variantId: variant.id, quantity: 0 }, quantity, variant.stock)) {
      announce(`${formatNumber(quantity)} عدد از ${product.name} به سبد خرید اضافه شد.`);
      open({ kind: "cart" });
    }
  }

  return (
    <div className="grid items-start gap-4 wide:grid-cols-[minmax(0,.9fr)_minmax(0,1fr)] wide:gap-6">
      <div className="relative aspect-[1.35] overflow-clip rounded-panel bg-muted wide:aspect-4/5">
        <Image src={product.image.src} alt={product.image.alt} fill sizes="(max-width: 640px) 85vw, 320px" />
      </div>
      <div className="grid gap-3.5">
        <p className="text-label text-muted-foreground">{product.description}</p>
        <ProductPrice product={product} />
        <fieldset className="min-w-0">
          <legend className="mb-[5px] text-label">رنگ <span className="font-normal text-muted-foreground">· {colors[color].name}</span></legend>
          <div className="flex flex-wrap gap-1.5">
            {product.colors.map((id) => <label className={variantChoice} key={id} title={colors[id].name}>
              <input className={variantInput} type="radio" name="product-color" checked={color === id} disabled={!availableColors.has(id)}
                onChange={() => { setColor(id); setSize(undefined); setRequested(1); }} />
              <span className="size-[23px] rounded-full border border-control" style={{ backgroundColor: colors[id].hex }} />
              <span className="sr-only">{colors[id].name}</span>
            </label>)}
          </div>
        </fieldset>
        <fieldset className="min-w-0">
          <legend className="mb-[5px] text-label">سایز</legend>
          <div className="flex flex-wrap justify-end gap-1.5" dir="ltr">
            {product.sizes.map((option) => <label className={variantChoice} key={option}>
              <input className={variantInput} type="radio" name="product-size" checked={size === option} onChange={() => { setSize(option); setRequested(1); }}
                disabled={!product.variants.some((entry) => entry.color === color && entry.size === option && entry.stock > 0)} />
              <span>{option}</span>
            </label>)}
          </div>
        </fieldset>
        <p className="text-label text-muted-foreground" role="status">
          {!availableColors.size ? "این محصول ناموجود است." : !variant ? "برای دیدن موجودی، سایز را انتخاب کن." :
            remaining ? `${formatNumber(remaining)} عدد برای افزودن به سبد موجود است.` : "موجودی این رنگ و سایز در سبد خرید شماست."}
        </p>
        {availableColors.size > 0 && <div role="group" aria-label="تعداد محصول" className="flex items-center justify-between gap-2 text-label">
          <span>تعداد</span>
          <div className="flex w-fit items-center rounded-full border border-border">
            <IconButton label="کاهش تعداد انتخابی" disabled={quantity <= 1} onClick={() => setRequested(quantity - 1)}><Minus size={16} aria-hidden="true" /></IconButton>
            <output aria-label="تعداد انتخابی" className="min-w-5 text-center">{formatNumber(quantity)}</output>
            <IconButton label="افزایش تعداد انتخابی" disabled={quantity >= remaining} onClick={() => setRequested(quantity + 1)}><Plus size={16} aria-hidden="true" /></IconButton>
          </div>
        </div>}
        <div className="flex items-center gap-2">
          <button type="button" className="action action-primary flex-1" disabled={!remaining} onClick={addProduct}>
            <ShoppingBag size={18} aria-hidden="true" /> افزودن به سبد
          </button>
          <WishlistButton id={product.id} name={product.name} />
        </div>
      </div>
    </div>
  );
}
