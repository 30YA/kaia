import { getCollections } from "@/features/collections/service";
import { editorialMetadata } from "@/config/editorial-metadata";
import { collectionHref } from "@/features/collections/location";

import { loadCollection } from "./content";

export function generateStaticParams() {
  return getCollections().map(({ id }) => ({ slug: id }));
}

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">) {
  const collection = loadCollection((await params).slug);
  return editorialMetadata({
    title: `${collection.name} | مجموعه‌های کایا`,
    description: collection.concept,
    image: collection.hero,
    path: collectionHref(collection.id),
  });
}

export default function CollectionPage() {
  return null;
}
