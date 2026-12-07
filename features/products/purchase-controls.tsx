"use client";

import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { useId, type ReactNode, type Ref } from "react";
import { IconButton } from "@/components/ui/primitives";
import { formatNumber } from "@/lib/format";
import { WishlistButton } from "../wishlist/wishlist-button";
import { colors } from "./options";
import { findVariant } from "./selection";
import type { Product } from "./types";
import type { useProductSelection } from "./use-product-selection";

type Selection = ReturnType<typeof useProductSelection>["selection"];

const choice = "relative grid size-touch shrink-0 cursor-pointer place-items-center rounded-lg border border-control text-label has-checked:border-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-disabled:cursor-default";
const input = "absolute inset-0 z-10 size-full cursor-[inherit] opacity-0";

export function PurchaseOptions({ product, selection, sizeField, sizeGuide }: { product: Product; selection: Selection; sizeField: Ref<HTMLFieldSetElement>; sizeGuide?: ReactNode }) {
  const id = useId();
  return (
    <div className="grid gap-3">
      <fieldset className="min-w-0">
        <legend className="mb-1.5 text-label">رنگ {selection.color && <span className="ms-1 font-normal text-muted-foreground">· {colors[selection.color].name}</span>}</legend>
        <div className="flex flex-wrap gap-2">
          {product.colors.map((color) => {
            const available = product.variants.some((variant) => variant.color === color && variant.stock > 0);
            const label = colors[color].name + (available ? "" : "، ناموجود");
            return (
              <label className={`${choice} rounded-full! ${available ? "" : "border-dashed"}`} key={color} title={label}>
                <input className={input} type="radio" name={`${id}-color`} checked={selection.color === color} onChange={() => selection.chooseColor(color)} />
                <span className="grid size-7 place-items-center rounded-full border border-control" style={{ backgroundColor: colors[color].hex }}>
                  {selection.color === color && <Check size={17} className={color === "bone" || color === "cream" ? "text-black" : "text-white"} aria-hidden="true" />}
                  {selection.color !== color && !available && <span className="h-px w-5 -rotate-45 bg-white mix-blend-difference" aria-hidden="true" />}
                </span>
                <span className="sr-only">{label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="relative">
        <fieldset ref={sizeField} className="min-w-0" aria-describedby={`${id}-stock`}>
          <legend className="mb-3 text-label">سایز</legend>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((size) => {
              const option = findVariant(product, selection.color, size);
              return (
                <label key={size} className={`${choice} has-checked:bg-primary has-checked:text-primary-foreground ${option?.stock ? "" : "border-dashed"}`}>
                  <input className={input} type="radio" name={`${id}-size`} checked={selection.size === size} disabled={!option}
                    aria-label={option?.stock ? size : `${size}، ${option ? "ناموجود" : "ارائه نشده"}`}
                    data-in-stock={Boolean(option?.stock)} onChange={() => selection.chooseSize(size)} />
                  <bdi className={!option?.stock ? "line-through" : undefined}>{size}</bdi>
                </label>
              );
            })}
          </div>
        </fieldset>
        {sizeGuide && <div className="absolute end-0 -top-2">{sizeGuide}</div>}
      </div>
      <div className="min-h-6 text-label text-muted-foreground" id={`${id}-stock`} role="status">
        <p>{selection.status}</p>
        {selection.message && <p className="mt-1 text-error">{selection.message}</p>}
      </div>
      {selection.hasStock && <div role="group" aria-label="تعداد محصول" className="flex items-center justify-between gap-2 text-label">
        <span>تعداد</span>
        <div className="flex w-fit items-center rounded-lg border border-control">
          <IconButton label="کاهش تعداد انتخابی" disabled={selection.quantity <= 1} onClick={() => selection.setRequested(selection.quantity - 1)}><Minus size={16} aria-hidden="true" /></IconButton>
          <output aria-label="تعداد انتخابی" className="min-w-6 text-center">{formatNumber(selection.quantity)}</output>
          <IconButton label="افزایش تعداد انتخابی" disabled={selection.quantity >= selection.remaining} onClick={() => selection.setRequested(selection.quantity + 1)}><Plus size={16} aria-hidden="true" /></IconButton>
        </div>
      </div>}
    </div>
  );
}

export function CartButton({ selection, buttonRef, compact = false }: { selection: Selection; buttonRef?: Ref<HTMLButtonElement>; compact?: boolean }) {
  return (
    <button ref={buttonRef} type="button" className={`action action-primary min-w-0 flex-1 ${compact ? "whitespace-normal! px-2! text-caption!" : ""}`}
      disabled={selection.purchaseBlocked} onClick={(event) => selection.addProduct(event.currentTarget)}>
      {!compact && <ShoppingBag size={18} aria-hidden="true" />}
      {selection.purchaseBlocked ? (Boolean(selection.variant?.stock) && selection.remaining === 0 ? "موجودی در سبد خرید است" : "ناموجود") : "افزودن به سبد خرید"}
    </button>
  );
}

export function PurchaseActions({ product, selection, buttonRef }: { product: Product; selection: Selection; buttonRef?: Ref<HTMLButtonElement> }) {
  return (
    <div className="flex items-center gap-2">
      <CartButton selection={selection} buttonRef={buttonRef} />
      <WishlistButton id={product.id} name={product.name} className="min-h-[46px] border! border-control" />
    </div>
  );
}
