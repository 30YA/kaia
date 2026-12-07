import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useShop } from "./panel-trigger";
import { productHref } from "./detail/location";
import { ProductPrice } from "./product-price";
import type { Product } from "./types";

export function ProductResult({ product }: { product: Product }) {
  const { close } = useShop();
  return (
    <Link href={productHref(product.slug)} onNavigate={close} prefetch={false} aria-label={product.name} className="product-result flex w-full min-w-0 items-center gap-3 rounded-panel p-1.5 text-start hover:bg-hover">
      <Image className="h-16 w-[60px] shrink-0 rounded-md" src={product.image.src} alt="" width={60} height={64} />
      <span className="min-w-0 flex-1"><strong>{product.name}</strong><ProductPrice product={product} /></span>
      <ArrowLeft className="shrink-0" size={17} aria-hidden="true" />
    </Link>
  );
}
