"use client";

import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { formatNumber } from "@/lib/format";
import { useCart } from "../cart/store";
import { useShop } from "./panel-trigger";
import { defaultColor, findVariant, purchaseQuantity, remainingStock, sizeForColor } from "./selection";
import { variantPrice } from "./pricing";
import type { ColorId, Product, ProductSize } from "./types";

export function useProductSelection(product: Product) {
  const [color, setColor] = useState(() => defaultColor(product));
  const [size, setSize] = useState<ProductSize>();
  const [requested, setRequested] = useState(1);
  const [message, setMessage] = useState("");
  const sizeField = useRef<HTMLFieldSetElement>(null);
  const { open, announce } = useShop();
  const pathname = usePathname();
  const addItem = useCart((store) => store.addItem);
  const variant = findVariant(product, color, size);
  const inCart = useCart(({ items }) => items.find(({ productId, variantId }) => productId === product.id && variantId === variant?.id)?.quantity ?? 0);
  const remaining = remainingStock(variant, inCart);
  const quantity = purchaseQuantity(requested, remaining);
  const hasStock = product.variants.some((option) => option.stock > 0);
  const colorInStock = product.variants.some((option) => option.color === color && option.stock > 0);
  const price = variantPrice(product, variant);
  const purchaseBlocked = !hasStock || Boolean(variant && remaining === 0) || Boolean(color && !colorInStock);

  const status = !hasStock ? "این محصول ناموجود است."
    : !color ? "رنگ موردنظر را انتخاب کن."
    : variant && variant.stock === 0 ? "این ترکیب رنگ و سایز ناموجود است."
    : !colorInStock ? "این رنگ در هیچ سایزی موجود نیست."
    : !size ? "برای دیدن موجودی، سایز را انتخاب کن."
    : !variant ? "این ترکیب رنگ و سایز ارائه نشده است."
    : remaining ? `${formatNumber(remaining)} عدد برای افزودن به سبد موجود است.`
    : "تمام موجودی این رنگ و سایز در سبد خرید شماست.";

  function changeVariant(nextColor?: ColorId, nextSize?: ProductSize) {
    const nextVariant = findVariant(product, nextColor, nextSize);
    const alreadyAdded = useCart.getState().items.find((item) => item.productId === product.id && item.variantId === nextVariant?.id)?.quantity ?? 0;
    setSize(nextSize);
    setRequested(purchaseQuantity(quantity, remainingStock(nextVariant, alreadyAdded)));
  }

  function chooseColor(next: ColorId) {
    const nextSize = sizeForColor(product, next, size);
    setColor(next);
    changeVariant(next, nextSize);
    setMessage(size && !nextSize ? "سایز قبلی برای این رنگ موجود نیست. لطفاً سایز را دوباره انتخاب کن." : "");
  }

  function chooseSize(next: ProductSize) {
    changeVariant(color, next);
    setMessage("");
  }

  function addProduct(source: HTMLButtonElement) {
    if (!size) {
      setMessage("برای افزودن به سبد خرید، ابتدا سایز را انتخاب کن.");
      const sizeOption = sizeField.current?.querySelector<HTMLElement>('input[data-in-stock="true"]');
      sizeOption?.focus({ preventScroll: true });
      sizeField.current?.scrollIntoView({ block: "nearest" });
      return;
    }
    if (!variant || remaining < quantity) return;
    if (addItem(product, variant.id, quantity)) {
      announce(`${formatNumber(quantity)} عدد از ${product.name} به سبد خرید اضافه شد.`);
      setRequested(1);
      const selectedSize = sizeField.current?.querySelector<HTMLElement>("input:checked");
      if (pathname !== "/cart") open({ kind: "cart" }, quantity === remaining ? selectedSize ?? source : source);
    } else {
      setMessage("تعداد انتخابی از موجودی قابل خرید بیشتر است. تعداد را دوباره بررسی کن.");
    }
  }

  return { sizeField, selection: { color, size, variant, remaining, quantity, price, purchaseBlocked, status, message, chooseColor, chooseSize, setRequested, addProduct, hasStock } };
}
