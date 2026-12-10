import { notFound } from "next/navigation";
import { cache } from "react";
import { getCollectionBySlug } from "@/features/collections/service";

export const loadCollection = cache((slug: string) => {
  const collection = getCollectionBySlug(slug);
  if (!collection) notFound();
  return collection;
});
