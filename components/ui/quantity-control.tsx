"use client";

import { Minus, Plus } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { IconButton } from "./primitives";

export function QuantityControl({ quantity, maximum, name, onChange }: {
  quantity: number;
  maximum: number;
  name?: string;
  onChange: (quantity: number) => void;
}) {
  const subject = name ?? "انتخابی";
  return (
    <div role="group" aria-label={name ? `تعداد ${name}` : "تعداد محصول"} className="flex w-fit items-center rounded-lg border border-control bg-surface">
      <IconButton label={`کاهش تعداد ${subject}`} disabled={quantity <= 1 || maximum < 1} onClick={() => onChange(Math.min(quantity - 1, maximum))}>
        <Minus size={16} aria-hidden="true" />
      </IconButton>
      <output aria-label={`تعداد ${subject}`} className="min-w-6 text-center text-label">{formatNumber(quantity)}</output>
      <IconButton label={`افزایش تعداد ${subject}`} disabled={quantity >= maximum} onClick={() => onChange(quantity + 1)}>
        <Plus size={16} aria-hidden="true" />
      </IconButton>
    </div>
  );
}
