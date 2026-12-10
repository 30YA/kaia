import type { CollectionId } from "../products/types";

export const collectionsPath = "/collections";

export function collectionHref(id: CollectionId) {
  return `${collectionsPath}/${id}`;
}
