"use client";

import { Ruler } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Modal } from "@/components/ui/modal";
import { formatNumber, formatPrice } from "@/lib/format";
import { ProductPrice } from "../product-price";
import { CartButton, PurchaseActions, PurchaseOptions } from "../purchase-controls";
import { colorImages, defaultColor } from "../selection";
import type { Product } from "../types";
import { discountPercent } from "../pricing";
import { useProductSelection } from "../use-product-selection";
import { detailColumns } from "./product-detail-layout";
import { ProductGallery } from "./product-gallery";
import type { SizeGuide } from "./content";

function SizeGuideDialog({ guide, close }: { guide: SizeGuide; close: () => void }) {
  return (
    <Modal title="راهنمای سایز" mode="dialog" viewKey="size-guide" onClose={close}>
      <p className="text-label text-muted-foreground">اعداد این جدول نمونه‌اند و اندازه‌های تأییدشدهٔ محصول نیستند.</p>
      <p className="mt-2 text-label">لباس را روی سطح صاف پهن کن. عرض سینه را از زیر بغل تا زیر بغل و قد را از کنار یقه تا لبهٔ پایین بگیر.</p>
      <p className="mt-1 text-label">{guide.fit}</p>
      <table className="mt-4 w-full table-fixed border-collapse text-center text-caption sm:text-label">
        <caption className="caption-top pb-2 text-start font-bold text-accent">اندازه‌های لباس به سانتی‌متر</caption>
        <thead className="bg-muted">
          <tr>{["سایز", "عرض سینه", "قد لباس", "عرض سرشانه", "طول آستین"].map((label) =>
            <th key={label} scope="col" className="border-b border-control px-1 py-2">{label}</th>)}</tr>
        </thead>
        <tbody>
          {guide.measurements.map((row) => (
            <tr key={row.size} className="border-b border-border">
              <th scope="row" className="p-2"><bdi>{row.size}</bdi></th>
              {[row.chest, row.length, row.shoulder, row.sleeve].map((measure, index) => <td key={index} className="px-1 py-2">{formatNumber(measure)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </Modal>
  );
}

export function ProductPurchase({ product, sizeGuide, summary, information }: {
  product: Product;
  sizeGuide: SizeGuide;
  summary: ReactNode;
  information: ReactNode;
}) {
  const { sizeField, selection } = useProductSelection(product);
  const primary = useRef<HTMLButtonElement>(null);
  const guideButton = useRef<HTMLButtonElement>(null);
  const [sticky, setSticky] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const photoSet = colorImages(product, selection.color);
  const discount = discountPercent(selection.price);

  useEffect(() => {
    if (!primary.current) return;
    const observer = new IntersectionObserver(([entry]) => setSticky(!entry.isIntersecting), { threshold: 0 });
    observer.observe(primary.current);
    return () => observer.disconnect();
  }, []);

  function closeGuide() {
    setShowGuide(false);
    requestAnimationFrame(() => guideButton.current?.focus({ preventScroll: true }));
  }

  return (
    <div className={detailColumns}>
      <ProductGallery key={selection.color} photos={photoSet} initial={selection.color === defaultColor(product)} />
      <div className="min-w-0">
        {summary}
        <div className="mt-4 grid gap-4 border-t border-border pt-3.5">
          <div className="flex flex-wrap items-baseline gap-2.5 text-[1.4rem] sm:text-[1.65rem]" aria-live="polite">
            <ProductPrice product={selection.price} prominent />
            {discount > 0 && <span className="rounded-full bg-muted px-2.5 py-0.5 text-caption text-accent">{formatNumber(discount)}٪ تخفیف</span>}
          </div>
          <PurchaseOptions product={product} selection={selection} sizeField={sizeField} sizeGuide={
            <button type="button" ref={guideButton} aria-haspopup="dialog" onClick={() => setShowGuide(true)}
              className="inline-flex min-h-touch items-center gap-1.5 rounded-sm px-1 text-caption text-accent underline underline-offset-4">
              <Ruler size={16} aria-hidden="true" /> راهنمای سایز
            </button>
          } />
          <PurchaseActions product={product} selection={selection} buttonRef={primary} />
        </div>
        {information}
      </div>
      {showGuide && <SizeGuideDialog guide={sizeGuide} close={closeGuide} />}
      {sticky && <aside aria-label="خرید سریع" className="fixed inset-x-0 bottom-0 z-[var(--layer-header)] border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] shadow-panel lg:hidden [html:has(dialog[open])_&]:hidden">
        <div className="shell flex min-h-16 items-center gap-2.5 py-2">
          <strong className="shrink-0 text-caption text-accent min-[360px]:text-label">{formatPrice(selection.price.priceToman)}</strong>
          <CartButton selection={selection} compact />
        </div>
      </aside>}
    </div>
  );
}
