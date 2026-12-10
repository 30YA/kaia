import { CollectionExperience } from "@/features/collections/experience";
import { loadCollection } from "./content";

export const ensureStatic = "navigation";

// Keep the prerendered content outside the page loading boundary.
export default async function CollectionLayout({ params, children }: LayoutProps<"/collections/[slug]">) {
  const collection = loadCollection((await params).slug);
  return <><CollectionExperience collection={collection} />{children}</>;
}
