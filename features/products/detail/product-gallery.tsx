"use client";

import Image from "next/image";
import { ImageOff, Maximize } from "lucide-react";
import { lazy, Suspense, useRef, useState } from "react";
import { GalleryNavigation, galleryKeys } from "./gallery-navigation";
import type { ProductImage } from "../types";

const ImageViewer = lazy(() => import("./product-image-viewer").then(({ ProductImageViewer }) => ({ default: ProductImageViewer })));

export function ProductGallery({ photos, initial }: { photos: readonly ProductImage[]; initial: boolean }) {
  const [index, setIndex] = useState(0);
  const [viewer, setViewer] = useState(false);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(false);
  const trigger = useRef<HTMLElement | null>(null);
  const photo = photos[index];
  const multiple = photos.length > 1;

  function move(direction: number) {
    setIndex((previous) => (previous + direction + photos.length) % photos.length);
  }

  return (
    <section aria-label="گالری محصول" className="min-w-0" onKeyDown={(event) => {
      if (!viewer && multiple) galleryKeys(event, move);
    }}>
      <div className={`grid min-w-0 items-start gap-3 ${multiple ? "lg:grid-cols-[minmax(0,1fr)_clamp(64px,7vw,100px)]" : ""}`}>
        <div className="min-w-0">
          <div className="relative grid aspect-square place-items-center overflow-clip rounded-panel border border-border bg-muted sm:aspect-[1.16] lg:aspect-[1.21]">
            {photo ? (
              <>
                <button className="absolute inset-0 z-10 cursor-zoom-in! touch-[pan-y_pinch-zoom] focus-visible:-outline-offset-4" type="button"
                  aria-label="مشاهدهٔ تصویر بزرگ" aria-haspopup="dialog"
                  onTouchStart={(event) => {
                    const touch = event.touches[0];
                    moved.current = false;
                    swipe.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
                  }}
                  onTouchEnd={(event) => {
                    const first = swipe.current;
                    swipe.current = null;
                    const touch = event.changedTouches[0];
                    if (!multiple || !first || !touch) return;
                    const dx = touch.clientX - first.x;
                    const dy = touch.clientY - first.y;
                    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) {
                      moved.current = true;
                      move(dx > 0 ? 1 : -1);
                    }
                  }}
                  onTouchCancel={() => { swipe.current = null; }}
                  onClick={(event) => {
                    if (event.detail && moved.current) { moved.current = false; return; }
                    trigger.current = event.currentTarget;
                    setViewer(true);
                  }}>
                  <Image key={photo.src} src={photo.src} alt={photo.alt} fill
                    loading={initial && index === 0 ? "eager" : undefined}
                    fetchPriority={initial && index === 0 ? "high" : undefined}
                    sizes="(max-width: 639px) calc(100vw - 32px), (max-width: 1023px) 91vw, (max-width: 1440px) 45vw, 675px"
                    className={multiple ? "object-cover object-[50%_16%]" : "object-contain"} />
                  <span className="absolute end-3 bottom-3 grid size-touch place-items-center rounded-full bg-image-button text-image-button-text">
                    <Maximize size={19} aria-hidden="true" />
                  </span>
                </button>
              </>
            ) : <p className="grid justify-items-center gap-3 p-5 text-center text-muted-foreground"><ImageOff size={28} aria-hidden="true" />عکس این رنگ در گالری موجود نیست.</p>}
          </div>
          {multiple && <div className="mt-3 flex justify-center lg:justify-start"><GalleryNavigation index={index} total={photos.length} move={move} /></div>}
        </div>
        {multiple && <ul aria-label="نماهای محصول" className="hidden max-h-full gap-2.5 lg:grid">
          {photos.map((item, position) => (
            <li key={item.src}>
              <button type="button" className="relative block aspect-square w-full overflow-clip rounded-lg border border-control bg-muted aria-pressed:border-accent aria-pressed:ring-1 aria-pressed:ring-accent"
                aria-label={item.alt} aria-pressed={position === index} onClick={() => setIndex(position)}>
                <Image src={item.src} alt="" fill sizes="100px" />
              </button>
            </li>
          ))}
        </ul>}
      </div>
      {viewer && photo && <Suspense fallback={<p role="status" className="mt-2 text-label text-muted-foreground">در حال باز کردن تصویر…</p>}>
        <ImageViewer photo={photo} index={index} total={photos.length} move={move}
          close={() => {
            setViewer(false);
            requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
          }} />
      </Suspense>}
    </section>
  );
}
