import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { PanelTrigger } from "./panel-trigger";
import { ProductPrice } from "./product-price";
import type { Product } from "./types";

export function ProductResult({ product }: { product: Product }) {
  return (
    <PanelTrigger view={{ kind: "product", id: product.id, name: product.name }} label={product.name} className="product-result flex w-full min-w-0 items-center gap-3 rounded-panel p-1.5 text-start hover:bg-muted">
      <Image className="h-16 w-[60px] shrink-0 rounded-md" src={product.image.src} alt="" width={60} height={64} />
      <span className="min-w-0 flex-1"><strong>{product.name}</strong><ProductPrice product={product} /></span>
      <ArrowLeft className="shrink-0" size={17} aria-hidden="true" />
    </PanelTrigger>
  );
}
