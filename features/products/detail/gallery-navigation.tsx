"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { KeyboardEvent } from "react";
import { IconButton } from "@/components/ui/primitives";
import { formatNumber } from "@/lib/format";

export function GalleryNavigation({ index, total, move }: { index: number; total: number; move: (direction: number) => void }) {
  return (
    <div className="flex items-center justify-center gap-2 text-label">
      <IconButton label="تصویر قبلی" className="rounded-full! border border-control" onClick={() => move(-1)}><ChevronRight size={19} aria-hidden="true" /></IconButton>
      <span className="min-w-[4ch] text-center text-muted-foreground" aria-live="polite">{formatNumber(index + 1)} از {formatNumber(total)}</span>
      <IconButton label="تصویر بعدی" className="rounded-full! border border-control" onClick={() => move(1)}><ChevronLeft size={19} aria-hidden="true" /></IconButton>
    </div>
  );
}

export function galleryKeys(event: KeyboardEvent, move: (direction: number) => void) {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  move(event.key === "ArrowLeft" ? 1 : -1);
}
