import { ProductDetail } from "@/features/products/detail/product-detail";
import { loadProduct } from "./product";

export const ensureStatic = "navigation";

// Keep the prerendered product visible before the page loading boundary hydrates.
export default async function ProductLayout({ params, children }: LayoutProps<"/products/[slug]">) {
  const product = loadProduct((await params).slug);
  return (
    <>
      <ProductDetail product={product} />
      {children}
    </>
  );
}
