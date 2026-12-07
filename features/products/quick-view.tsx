"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ImageOff } from "lucide-react";
import { useShop } from "./panel-trigger";
import { productHref } from "./detail/location";
import { ProductPrice } from "./product-price";
import { PurchaseActions, PurchaseOptions } from "./purchase-controls";
import { colorImages } from "./selection";
import type { Product } from "./types";
import { useProductSelection } from "./use-product-selection";

export function QuickView({ product }: { product: Product }) {
  const { sizeField, selection } = useProductSelection(product);
  const { close } = useShop();
  const photo = colorImages(product, selection.color)[0];

  return (
    <div className="grid items-start gap-4 wide:grid-cols-[minmax(0,.9fr)_minmax(0,1fr)] wide:gap-6">
      <div className="relative grid aspect-[1.35] place-items-center overflow-clip rounded-panel border border-border bg-muted wide:aspect-4/5">
        {photo ? <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 85vw, 320px" />
          : <p className="grid justify-items-center gap-2 p-3 text-center text-label text-muted-foreground"><ImageOff aria-hidden="true" size={22} />تصویر این رنگ در دسترس نیست.</p>}
      </div>
      <div className="grid gap-3.5">
        <p className="text-label text-muted-foreground">{product.description}</p>
        <ProductPrice product={selection.price} />
        <PurchaseOptions product={product} selection={selection} sizeField={sizeField} />
        <PurchaseActions product={product} selection={selection} />
        <Link href={productHref(product.slug)} onNavigate={close} prefetch={false}
          className="inline-flex min-h-touch items-center gap-2 text-label text-accent underline-offset-4 hover:underline">
          مشاهده جزئیات محصول <ArrowLeft size={17} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
