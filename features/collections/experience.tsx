import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { EditorialBreadcrumb, EditorialFigure, EditorialHeading, EditorialHero, editorialKicker, editorialProse } from "@/components/editorial/presentation";
import { EditorialProducts } from "@/components/editorial/product-section";
import { ArrowLink } from "@/components/ui/primitives";
import { getProductsByIds } from "@/features/products/service";
import { catalogHref } from "@/features/products/catalog/query";
import { getCollectionProducts } from "@/features/products/catalog/service";
import { productHref } from "@/features/products/detail/location";
import { collectionHref, collectionsPath } from "./location";
import { getRelatedCollections } from "./service";
import type { EditorialCollection } from "./types";
import { formatNumber } from "@/lib/format";

export function CollectionCard({ collection, featured = false }: { collection: EditorialCollection; featured?: boolean }) {
  const { id, name, description, image, tagline } = collection;
  const { total } = getCollectionProducts(id, 1);
  return (
    <article className={`group min-w-0 border-border bg-surface ${featured ? "grid items-center overflow-clip rounded-panel border md:grid-cols-[1.2fr_1fr]" : "border-b"}`}>
      <Link href={collectionHref(id)} aria-label={`مشاهده ${name}`} className="block rounded-panel focus-visible:-outline-offset-4" prefetch={false}>
        <EditorialFigure image={image} className={featured ? "aspect-4/3 md:aspect-8/5" : "aspect-4/3"} focus="50% 36%" />
      </Link>
      <div className={featured ? "p-[clamp(1.25rem,4vw,4rem)]" : "px-4 pt-4 pb-3 md:px-6"}>
        <p className={`${editorialKicker} mb-2`}>{featured ? "مجموعهٔ منتخب" : `${formatNumber(total)} محصول`}</p>
        <h3 className={featured ? "text-[clamp(1.55rem,3vw,2.7rem)]" : "text-heading"}>{name}</h3>
        <p className="mt-1 text-muted-foreground">{featured ? tagline : description}</p>
        {featured && <p className="mt-2 text-label text-muted-foreground">{formatNumber(total)} محصول</p>}
        <ArrowLink href={collectionHref(id)} className="mt-2 inline-flex min-h-touch items-center gap-2 font-bold text-accent hover:underline motion-safe:[&>svg]:transition-transform motion-safe:hover:[&>svg]:-translate-x-1">مشاهده مجموعه</ArrowLink>
      </div>
    </article>
  );
}

export function CollectionExperience({ collection }: { collection: EditorialCollection }) {
  const { id, name, tagline, concept, hero, story, lookbook } = collection;
  const { items, total } = getCollectionProducts(id, 4);
  const related = getRelatedCollections(id);
  const lookbookProducts = new Map(
    getProductsByIds(lookbook?.flatMap(({ productId }) => productId ? [productId] : []) ?? [])
      .filter(({ collectionIds }) => collectionIds.includes(id))
      .map((product) => [product.id, product]),
  );
  const catalog = catalogHref({ collection: [id] });

  return (
    <>
      <EditorialHero title={name} kicker={tagline} description={concept} image={hero} focalPoint={collection.heroFocus}
        trail={{ href: "#collection-products", label: "کشف محصولات مجموعه" }} />
      <EditorialBreadcrumb current={name} parent={{ label: "مجموعه‌ها", href: collectionsPath }} />
      <section className="shell grid items-center gap-6 py-[clamp(2.5rem,6vw,6rem)] md:grid-cols-[1fr_1.15fr] md:gap-[clamp(2rem,6vw,7rem)]" aria-labelledby="collection-story">
        <div>
          <EditorialHeading id="collection-story" kicker="روایت مجموعه">{story.title}</EditorialHeading>
          <div className={`${editorialProse} mt-4`}>{story.paragraphs.map((text) => <p key={text}>{text}</p>)}</div>
          {story.quote && <blockquote className="mt-6 border-s-2 border-accent ps-4 text-lg text-accent">{story.quote}</blockquote>}
        </div>
        <EditorialFigure image={story.image} className="aspect-4/3 md:aspect-3/2" focus="50% 38%" />
      </section>
      {!!lookbook?.length && <section id="collection-lookbook" className="border-y border-border bg-surface py-[clamp(2rem,5vw,5rem)]" aria-labelledby="collection-lookbook-title">
        <div className="shell">
          <EditorialHeading id="collection-lookbook-title" kicker="نگاهی نزدیک‌تر">لوک‌بوک مجموعه</EditorialHeading>
          <div className={`mt-6 grid gap-5 ${lookbook.length > 2 ? "md:grid-cols-[1.18fr_1fr_1fr]" : "md:grid-cols-2"}`}>
            {lookbook.map(({ image, caption, productId }) => {
              const product = productId ? lookbookProducts.get(productId) : undefined;
              return <div key={image.src}>
                <EditorialFigure image={image} caption={caption} className="aspect-5/4 md:aspect-4/5" sizes={lookbook.length > 2 ? "(max-width: 767px) 96vw, 35vw" : undefined} />
                {product && <Link href={productHref(product.slug)} prefetch={false} className="inline-flex min-h-touch items-center gap-2 text-label text-accent hover:underline">مشاهده {product.name}<ArrowLeft size={16} aria-hidden="true" /></Link>}
              </div>;
            })}
          </div>
        </div>
      </section>}
      <EditorialProducts id="collection-products" title="منتخب محصولات مجموعه" products={items}
        empty="در حال حاضر محصولی در این مجموعه موجود نیست.">
        {!!total && <ArrowLink href={catalog} className="action action-primary whitespace-normal">مشاهده همه محصولات این مجموعه</ArrowLink>}
      </EditorialProducts>
      {!!related.length && <section className="shell mt-section" aria-labelledby="related-collections">
        <EditorialHeading id="related-collections">داستان‌های دیگری برای کشف کردن</EditorialHeading>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">{related.map((entry) => <CollectionCard key={entry.id} collection={entry} />)}</div>
      </section>}
      <section className="shell mt-section" aria-labelledby="collection-invitation">
        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-border py-5">
          <h2 id="collection-invitation" className="text-xl">{total ? "ادامهٔ این مجموعه را در فروشگاه ببین." : "مجموعه‌های دیگر کایا را کشف کن."}</h2>
          <ArrowLink href={total ? catalog : collectionsPath}>{total ? "رفتن به کاتالوگ مجموعه" : "مشاهده مجموعه‌ها"}</ArrowLink>
        </div>
      </section>
    </>
  );
}
