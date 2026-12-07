import { notFound } from "next/navigation";
import { cache } from "react";
import { getProductBySlug } from "@/features/products/service";

export const loadProduct = cache((slug: string) => {
  const product = getProductBySlug(slug);
  if (!product) notFound();
  return product;
});
