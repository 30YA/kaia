"use client";

import Image from "next/image";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { IconButton } from "@/components/ui/primitives";
import { formatNumber } from "@/lib/format";
import type { ProductImage } from "../types";
import { GalleryNavigation, galleryKeys } from "./gallery-navigation";

export function ProductImageViewer({ photo, index, total, move, close }: {
  photo: ProductImage;
  index: number;
  total: number;
  move: (direction: number) => void;
  close: () => void;
}) {
  const [zoom, setZoom] = useState(1);
  function changeImage(direction: number) {
    setZoom(1);
    move(direction);
  }
  return (
    <Modal title="نمای بزرگ تصویر محصول" mode="viewer" viewKey="product-gallery" onClose={close}>
      <div className="grid min-h-0 gap-3" onKeyDown={(event) => {
        if (total > 1 && !(event.target instanceof HTMLElement && event.target.dataset.zoomViewport)) galleryKeys(event, changeImage);
      }}>
        <div className="h-[min(55dvh,720px)] overflow-auto rounded-lg bg-muted" key={photo.src} data-zoom-viewport="true" tabIndex={zoom > 1 ? 0 : undefined} aria-label="محدودهٔ پیمایش تصویر بزرگ">
          <div className="relative min-w-full" style={{ width: `${zoom * 100}%`, height: `min(${zoom * 55}dvh,${zoom * 720}px)` }}>
            <Image src={photo.src} alt={photo.alt} fill sizes={zoom > 1 ? "1800px" : "(max-width: 1080px) 96vw, 1040px"} loading="eager" className="object-contain" />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-between">
          <div className="flex items-center gap-1">
            <IconButton label="کوچک‌نمایی" disabled={zoom <= 1} onClick={() => setZoom(zoom - 0.5)}><Minus size={19} aria-hidden="true" /></IconButton>
            <output className="text-label text-muted-foreground" aria-label="میزان بزرگ‌نمایی">{formatNumber(zoom * 100)}٪</output>
            <IconButton label="بزرگ‌نمایی" disabled={zoom >= 2.5} onClick={() => setZoom(zoom + 0.5)}><Plus size={19} aria-hidden="true" /></IconButton>
            <IconButton label="بازنشانی بزرگ‌نمایی" disabled={zoom === 1} onClick={() => setZoom(1)}><RotateCcw size={17} aria-hidden="true" /></IconButton>
          </div>
          {total > 1 && <GalleryNavigation index={index} total={total} move={changeImage} />}
        </div>
      </div>
    </Modal>
  );
}
