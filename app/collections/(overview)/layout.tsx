import type { ReactNode } from "react";
import { EditorialBreadcrumb, EditorialHeading, EditorialHero } from "@/components/editorial/presentation";
import { editorialMetadata } from "@/config/editorial-metadata";
import { CollectionCard } from "@/features/collections/experience";
import { collectionsPath } from "@/features/collections/location";
import { getCollections, getFeaturedCollection } from "@/features/collections/service";
import { NewsletterSection } from "@/features/home/editorial";

const image = { src: "/images/brand/hoodie.webp", alt: "چین‌های هودی زیتونی و گلدوزی کایا در نور کم" };
const description = "طرح‌هایی الهام‌گرفته از طبیعت، هنر و چیزهایی فراتر از روزمرگی.";

export const ensureStatic = "navigation";

export const metadata = editorialMetadata({
  title: "مجموعه‌های اختصاصی کایا | تیشرت و هودی مینیمال",
  description, path: collectionsPath, image,
});

export default function CollectionsLayout({ children }: { children: ReactNode }) {
  const featured = getFeaturedCollection();
  const others = getCollections().filter(({ id }) => id !== featured?.id);
  return (
    <>
      <EditorialBreadcrumb current="مجموعه‌ها" />
      <EditorialHero title="هر مجموعه، یک داستان." kicker="مجموعه‌های کایا" description={description} image={image} focalPoint="50% 55%" />
      {featured && <section className="shell mt-section" aria-label="مجموعهٔ منتخب">
        <h2 className="sr-only">مجموعهٔ منتخب</h2>
        <CollectionCard collection={featured} featured />
      </section>}
      {!!others.length && <section className="shell mt-section" aria-labelledby="collections-gallery">
        <EditorialHeading id="collections-gallery">مجموعه‌های دیگر</EditorialHeading>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">{others.map((collection) => <CollectionCard key={collection.id} collection={collection} />)}</div>
      </section>}
      <NewsletterSection editorial />
      {children}
    </>
  );
}
