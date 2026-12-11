"use client";

import Image from "next/image";
import Link from "next/link";
import { CircleAlert, Heart, Pencil, ShoppingBag, Trash2 } from "lucide-react";
import { memo, useRef, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { IconButton } from "@/components/ui/primitives";
import { QuantityControl } from "@/components/ui/quantity-control";
import { formatNumber, formatPrice } from "@/lib/format";
import { productHref } from "../products/detail/location";
import { colors } from "../products/options";
import { useShop } from "../products/panel-trigger";
import { variantPrice } from "../products/pricing";
import { VariantOptions } from "../products/purchase-controls";
import { colorImages, findVariant, sizeForColor } from "../products/selection";
import type { ColorId, ProductSize, ProductVariant } from "../products/types";
import { useWishlist } from "../wishlist/store";
import { cartItemKey, type CartItem as Item, type CartProduct } from "./model";
import type { CartLine } from "./pricing";
import { cartLineClass, cartLineLayoutClass, cartPhotoClass, cartTextActionClass } from "./styles";
import { useCart } from "./store";

function issueMessage(issue: CartLine["issue"], stock = 0) {
  switch (issue) {
    case "product": return "این محصول دیگر در فروشگاه عرضه نمی‌شود.";
    case "variant": return "این ترکیب رنگ و سایز دیگر عرضه نمی‌شود.";
    case "stock": return "این رنگ و سایز ناموجود است.";
    case "quantity": return `فقط ${formatNumber(stock)} عدد موجود است. تعداد را کاهش بده.`;
    case "price": return "قیمت این کالا در دسترس نیست.";
  }
}

function VariantEditor({ product, variant, item, onClose, onSave }: {
  product: CartProduct;
  variant?: ProductVariant;
  item: Item;
  onClose: () => void;
  onSave: () => void;
}) {
  const [color, setColor] = useState(variant?.color);
  const [size, setSize] = useState(variant?.size);
  const [message, setMessage] = useState("");
  const key = cartItemKey(item);
  const target = findVariant(product, color, size);
  const destinationQuantity = useCart(({ items }) => items.find((entry) =>
    entry.productId === product.id && entry.variantId === target?.id && entry.variantId !== item.variantId)?.quantity ?? 0);
  const finalQuantity = item.quantity + destinationQuantity;
  const fits = Boolean(target && Number.isSafeInteger(finalQuantity) && finalQuantity <= target.stock && target.stock > 0);
  const pendingChange = target && target.id !== item.variantId;
  const photo = colorImages(product, color)[0] ?? product.image;
  const price = variantPrice(product, target);
  const status = !color ? "رنگ موردنظر را انتخاب کن."
    : !size ? "سایز موردنظر را انتخاب کن."
    : !target?.stock ? "این ترکیب رنگ و سایز ناموجود است."
    : !fits ? `فقط ${formatNumber(target.stock)} عدد موجود است. ابتدا تعداد را در سبد اصلاح کن.`
    : destinationQuantity ? `این گزینه در سبد هست و تعداد آن به ${formatNumber(finalQuantity)} عدد می‌رسد.`
    : `${formatNumber(target.stock)} عدد موجود است.`;

  function chooseColor(nextColor: ColorId) {
    const nextSize = sizeForColor(product, nextColor, size);
    setColor(nextColor);
    setSize(nextSize);
    setMessage(size && !nextSize ? "سایز قبلی برای این رنگ موجود نیست. سایز را دوباره انتخاب کن." : "");
  }

  function chooseSize(nextSize: ProductSize) {
    setSize(nextSize);
    setMessage("");
  }

  function save() {
    if (!target || !fits || !pendingChange) return;
    if (useCart.getState().updateVariant(key, product, target.id)) onSave();
    else setMessage("موجودی این گزینه تغییر کرده است. رنگ، سایز یا تعداد را بررسی کن.");
  }

  return (
    <Modal title="ویرایش رنگ و سایز" mode="dialog" viewKey={key} onClose={onClose} footer={
      <div className="flex flex-wrap gap-2">
        <button type="button" className="action action-primary flex-1" disabled={!fits || !pendingChange} onClick={save}>ذخیره تغییرات</button>
        <button type="button" className="action border-control hover:bg-hover" onClick={onClose}>لغو</button>
      </div>
    }>
      <div className="grid grid-cols-[88px_minmax(0,1fr)] items-start gap-3.5 sm:grid-cols-[176px_minmax(0,1fr)] sm:gap-5">
        <Image src={photo.src} alt={photo.alt} width={176} height={220} sizes="(max-width: 639px) 88px, 176px" className="aspect-4/5 w-[88px] rounded-panel sm:row-span-2 sm:w-44" />
        <div className="min-w-0">
          <h3 className="text-product">{product.name}</h3>
          <p className="mt-1 text-label text-accent">{formatPrice(price.priceToman)}</p>
        </div>
        <div className="col-span-full sm:col-start-2 sm:col-end-auto">
          <VariantOptions product={product} selection={{ color, size, status, message, chooseColor, chooseSize }} />
        </div>
      </div>
    </Modal>
  );
}

export const CartLineItem = memo(function CartLineItem({ item, product, variant, unitPrice, previousPrice, lineTotal, priceChanged, issue, compact = false }: CartLine & { compact?: boolean }) {
  const [editing, setEditing] = useState(false);
  const article = useRef<HTMLLIElement>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  const { close, announce } = useShop();
  const key = cartItemKey(item);
  const name = product?.name ?? "محصول حذف‌شده";
  const href = product ? productHref(product.slug) : undefined;
  const photo = product && (colorImages(product, variant?.color)[0] ?? product.image);
  const closeDrawer = compact ? close : undefined;
  const warning = issueMessage(issue, variant?.stock);

  function focusAfterChange(removed: boolean) {
    const row = article.current;
    const list = row?.parentElement;
    const fallback = document.getElementById(compact ? "drawer-cart-link" : "cart-heading");
    const adjacent = row?.nextElementSibling ?? row?.previousElementSibling;
    const destination = removed ? adjacent?.querySelector<HTMLElement>("[data-cart-focus]") : undefined;
    requestAnimationFrame(() => {
      const current = destination?.isConnected ? destination : list?.querySelector<HTMLElement>("[data-cart-focus]");
      (current?.isConnected ? current : fallback)?.focus();
    });
  }

  function remove(saved = false) {
    focusAfterChange(true);
    useCart.getState().removeItem(key);
    announce(saved ? `${name} به علاقه‌مندی‌ها منتقل شد.` : `${name} از سبد حذف شد.`);
  }

  function moveToWishlist() {
    if (!product) return;
    try {
      useWishlist.getState().add(product.id);
    } catch {
      announce("ذخیره در علاقه‌مندی‌ها ممکن نشد. محصول در سبد باقی ماند.");
      return;
    }
    remove(true);
  }

  function changeQuantity(quantity: number) {
    if (product) useCart.getState().updateQuantity(key, product, quantity);
  }

  function closeEditor() {
    setEditing(false);
    requestAnimationFrame(() => editButton.current?.focus({ preventScroll: true }));
  }

  return (
    <li ref={article} data-cart-line className={`${cartLineClass} ${compact ? "grid-cols-[68px_minmax(0,1fr)_auto] gap-x-[9px] gap-y-1.5 bg-muted p-2.5" : cartLineLayoutClass}`}>
      {href && photo ? (
        <Link href={href} onNavigate={closeDrawer} prefetch={false} aria-label={`جزئیات ${name}`} className={`block focus-visible:-outline-offset-3 ${cartPhotoClass} ${compact ? "row-span-2" : "lg:row-span-2"}`}>
          <Image src={photo.src} alt="" fill sizes={compact ? "68px" : "(min-width: 1024px) 120px, 76px"} className="object-[50%_35%]" />
        </Link>
      ) : <div className={`grid place-items-center text-muted-foreground ${cartPhotoClass} ${compact ? "row-span-2" : "lg:row-span-2"}`}><ShoppingBag aria-hidden="true" size={24} /></div>}
      <div className="min-w-0">
        <h3 className="text-product leading-snug">
          {href ? <Link data-cart-focus href={href} onNavigate={closeDrawer} prefetch={false} className="hover:text-accent">{name}</Link> : name}
        </h3>
        {variant && <p className="mt-1 flex flex-wrap items-center gap-x-2 text-label text-muted-foreground">
          <span className="size-3 rounded-full border border-control" style={{ backgroundColor: colors[variant.color].hex }} aria-hidden="true" />
          <span>{colors[variant.color].name}</span><span aria-hidden="true">·</span><bdi>{variant.size}</bdi>
        </p>}
        {unitPrice !== undefined && !compact && <div className="mt-2 flex flex-wrap items-baseline gap-x-2 text-caption text-muted-foreground">
          <span>قیمت واحد</span><span>{formatPrice(unitPrice)}</span>
          {previousPrice !== undefined && previousPrice > unitPrice && <del aria-label={`قیمت پیشین ${formatPrice(previousPrice)}`}>{formatPrice(previousPrice)}</del>}
        </div>}
      </div>
      <div className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-money [&>strong]:order-1 ${compact ? "col-start-2 col-end-[-1]" : "col-span-full lg:col-start-3 lg:col-end-auto lg:flex-col lg:items-end lg:[&>strong]:-order-1"}`}>
        {!issue && <strong className="text-accent">{formatPrice(lineTotal)}</strong>}
        {variant && variant.stock > 0
          ? <QuantityControl name={name} quantity={item.quantity} maximum={variant.stock} onChange={changeQuantity} />
          : <p className="text-label text-muted-foreground">{formatNumber(item.quantity)} عدد</p>}
      </div>
      {(warning || priceChanged) && <div className={`col-span-full grid gap-1 text-caption ${compact ? "row-start-3" : "lg:col-start-2 lg:col-end-[-1]"}`} role="status">
        {warning && <p className="flex items-start gap-1.5 text-error"><CircleAlert size={15} className="mt-0.5 shrink-0" aria-hidden="true" />{warning}</p>}
        {priceChanged && <p className="text-warning">قیمت یا تخفیف این کالا تغییر کرده است. قیمت فعلی نمایش داده می‌شود.</p>}
      </div>}
      <div className={`flex flex-wrap items-center gap-x-[clamp(8px,2vw,20px)] ${compact ? "col-start-3 row-start-1" : "col-span-full border-bs border-border pt-0.5 lg:col-start-2 lg:col-end-[-1]"}`}>
        {product && !compact && <>
          <button ref={editButton} type="button" className={cartTextActionClass} onClick={() => setEditing(true)} aria-label={`ویرایش رنگ و سایز ${name}`}>
            <Pencil size={15} aria-hidden="true" />ویرایش رنگ و سایز
          </button>
          <button type="button" className={cartTextActionClass} onClick={moveToWishlist} aria-label={`انتقال به علاقه‌مندی‌ها: ${name}`}>
            <Heart size={16} aria-hidden="true" />انتقال به علاقه‌مندی‌ها
          </button>
        </>}
        <IconButton data-cart-focus={!href ? "" : undefined} label={`حذف ${name} از سبد`} onClick={() => remove()} className="ms-auto text-muted-foreground hover:text-error">
          <Trash2 size={18} aria-hidden="true" />
        </IconButton>
      </div>
      {product && editing && <VariantEditor product={product} variant={variant} item={item} onClose={closeEditor} onSave={() => {
        setEditing(false);
        focusAfterChange(false);
        announce("رنگ و سایز کالا به‌روز شد.");
      }} />}
    </li>
  );
});
