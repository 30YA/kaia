import type { ReactNode } from "react";
import { ProductCard } from "@/features/products/product-card";
import type { Product } from "@/features/products/types";
import { EditorialHeading } from "./presentation";

export function EditorialProducts({ id, title, products, children, empty }: {
  id: string;
  title: string;
  products: readonly Product[];
  children?: ReactNode;
  empty?: string;
}) {
  if (!products.length && !empty) return null;
  return (
    <section id={id} className="shell mt-section" aria-labelledby={`${id}-title`}>
      <EditorialHeading id={`${id}-title`}>{title}</EditorialHeading>
      {products.length ? (
        <ul className="mt-5 grid grid-cols-2 gap-card-gap md:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => <li key={product.id} className="min-w-0"><ProductCard product={product} imageSizes="(max-width: 767px) 47vw, (max-width: 1279px) 31vw, (max-width: 1440px) 23vw, 334px" /></li>)}
        </ul>
      ) : <p className="mt-4 rounded-panel border border-border bg-surface p-5 text-muted-foreground">{empty}</p>}
      {children && <div className="mt-5">{children}</div>}
    </section>
  );
}
