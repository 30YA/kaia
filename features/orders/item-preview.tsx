import Image from "next/image";
import { formatNumber, formatPrice } from "@/lib/format";
import { colors } from "../products/options";
import type { ColorId, ProductImage } from "../products/types";

export function ItemPreview({ name, image, color, size, quantity, total }: {
  name: string;
  image: ProductImage;
  color: string;
  size: string;
  quantity: number;
  total: number;
}) {
  const colorLabel = Object.hasOwn(colors, color) ? colors[color as ColorId].name : color;
  return (
    <li className="grid grid-cols-[52px_minmax(0,1fr)] items-center gap-x-[9px] gap-y-0.5 py-1 text-caption sm:grid-cols-[52px_minmax(0,1fr)_auto]">
      <Image src={image.src} alt="" width={52} height={64} sizes="52px" className="row-span-2 h-16 w-[52px] rounded-md bg-muted sm:row-auto" />
      <div className="grid wrap-anywhere [&>span]:text-muted-foreground">
        <strong>{name}</strong>
        <span>{colorLabel} · <bdi>{size}</bdi> · {formatNumber(quantity)} عدد</span>
      </div>
      <strong className="col-start-2 self-start text-accent sm:col-auto sm:self-center">{formatPrice(total)}</strong>
    </li>
  );
}
