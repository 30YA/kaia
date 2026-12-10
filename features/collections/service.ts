import { collectionData } from "./data";

export function getCollections() {
  return collectionData;
}

export function getCollectionBySlug(slug: string) {
  return getCollections().find(({ id }) => id === slug);
}

export function getFeaturedCollection() {
  return getCollections().find(({ featured }) => featured) ?? getCollections()[0];
}

export function getRelatedCollections(slug: string) {
  return getCollections().filter(({ id }) => id !== slug);
}

export function getCollectionsByIds(ids: readonly string[]) {
  return [...new Set(ids)].flatMap((slug) => {
    const collection = getCollectionBySlug(slug);
    return collection ? [collection] : [];
  });
}
