import { EditorialBreadcrumb, EditorialFigure, EditorialHeading, editorialKicker, wideEditorialSizes } from "@/components/editorial/presentation";
import { EditorialProducts } from "@/components/editorial/product-section";
import { ArrowLink } from "@/components/ui/primitives";
import { collectionHref } from "@/features/collections/location";
import { NewsletterSection } from "@/features/home/editorial";
import { ArticleByline, ArticleGrid } from "./cards";
import { articleSections } from "./content";
import { articleHref, journalPath } from "./query";
import { getArticleReferences } from "./references";
import { getRelatedArticles } from "./service";
import { ArticleShare } from "./share";
import { articleCategories, type Article } from "./types";

function ContentsLinks({ sections }: { sections: ReturnType<typeof articleSections> }) {
  return <ol className="divide-y divide-border">
    {sections.map(({ anchor, title }) => <li key={anchor}>
      <a className="flex min-h-touch items-center py-1 text-label text-muted-foreground hover:text-accent hover:underline" href={`#${anchor}`}>{title}</a>
    </li>)}
  </ol>;
}

export function ArticleView({ article }: { article: Article }) {
  const sections = articleSections(article);
  const hasContents = sections.length > 2;
  const { products, collections } = getArticleReferences(article);
  const related = getRelatedArticles(article);

  return (
    <>
      <article>
        <EditorialBreadcrumb current={article.title} parent={{ label: "مجله کایا", href: journalPath }} />
        <header className="shell pt-[clamp(1.5rem,4.5vw,4rem)] pb-[clamp(1.5rem,4vw,3.5rem)]">
          <div className="mx-auto max-w-[54rem]">
            <p className={`${editorialKicker} mb-4`}>{articleCategories[article.category]}</p>
            <h1 className="text-[clamp(2rem,5vw,4.4rem)] leading-[1.26]">{article.title}</h1>
            <p className="mt-4 max-w-[58ch] text-base leading-[1.95] text-muted-foreground md:text-lg">{article.excerpt}</p>
            <div className="mt-5 border-t border-border pt-3"><ArticleByline article={article} author /></div>
          </div>
        </header>
        <div className="shell">
          <EditorialFigure image={article.cover} focus={article.coverFocus} className="aspect-5/4 sm:aspect-16/9 lg:aspect-12/5" sizes={wideEditorialSizes} eager />
        </div>
        <div className={`shell mt-[clamp(1.5rem,6vw,5rem)] ${hasContents ? "lg:grid lg:grid-cols-[minmax(12rem,1fr)_minmax(0,46rem)_minmax(0,0.65fr)] lg:gap-8" : ""}`}>
          {hasContents && <>
            <details className="mb-6 rounded-panel border border-border bg-surface px-4 lg:hidden">
              <summary className="min-h-touch cursor-pointer py-3 font-bold">در این مقاله می‌خوانید</summary>
              <nav className="border-t border-border" aria-label="فهرست مطالب مقاله"><ContentsLinks sections={sections} /></nav>
            </details>
            <aside className="hidden self-start lg:sticky lg:top-24 lg:block">
              <nav aria-label="فهرست مطالب مقاله" className="rounded-panel border border-border bg-surface p-4 xl:p-5">
                <p className="mb-2 font-bold">در این مقاله می‌خوانید</p>
                <ContentsLinks sections={sections} />
              </nav>
            </aside>
          </>}
          <div className="mx-auto w-full max-w-[46rem] min-w-0 text-[1.0625rem] leading-[2.05]">
            <p className="text-lg leading-[2.05]">{article.intro}</p>
            {sections.map(({ anchor, title, paragraphs, figure, quote }) => <section key={anchor} className="mt-9 md:mt-12" aria-labelledby={anchor}>
              <h2 id={anchor} tabIndex={-1} className="text-[clamp(1.4rem,3vw,2.1rem)] leading-[1.45]">{title}</h2>
              <div className="mt-4 space-y-4 text-muted-foreground">{paragraphs.map((text, index) => <p key={index}>{text}</p>)}</div>
              {figure && <div className="mt-5"><EditorialFigure {...figure} sizes="(max-width: 767px) 96vw, 736px" /></div>}
              {quote && <blockquote className="mt-6 border-s-2 border-accent ps-4 text-xl text-accent">{quote}</blockquote>}
            </section>)}
            {!!collections.length && <ul aria-label="مجموعه‌های مرتبط" className="mt-6">
              {collections.map(({ id, name }) => <li key={id}><ArrowLink href={collectionHref(id)} className="inline-flex min-h-touch items-center gap-2 font-bold text-accent hover:underline">کشف {name}</ArrowLink></li>)}
            </ul>}
            <div className="mt-8"><ArticleShare title={article.title} path={articleHref(article.slug)} /></div>
          </div>
        </div>
      </article>
      <EditorialProducts id="article-products" title="محصولات مرتبط با این مقاله" products={products} />
      {!!related.length && <section className="shell mt-section" aria-labelledby="related-articles">
        <EditorialHeading id="related-articles">مطالبی که شاید دوست داشته باشی</EditorialHeading>
        <div className="mt-5"><ArticleGrid articles={related} /></div>
      </section>}
      <NewsletterSection editorial />
    </>
  );
}
