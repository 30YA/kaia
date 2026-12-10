import Link from "next/link";
import { Search } from "lucide-react";
import { EditorialBreadcrumb, EditorialHeading, editorialKicker } from "@/components/editorial/presentation";
import { ArrowLink } from "@/components/ui/primitives";
import { NewsletterSection } from "@/features/home/editorial";
import { formatNumber } from "@/lib/format";
import { ArticleCard, ArticleGrid } from "./cards";
import { journalHref, type JournalQuery } from "./query";
import { getArticleCategories, getArticles, getFeaturedArticle } from "./service";

export const journalDescription = "روایت‌هایی از طبیعت، هنر، استایل و زندگی در مسیر خودمان.";

export function JournalIndex({ query }: { query: JournalQuery }) {
  const articles = getArticles(query);
  const featured = query.q || query.category ? undefined : getFeaturedArticle();
  const results = featured ? articles.filter(({ id }) => id !== featured.id) : articles;
  const categories = [{ id: undefined, label: "همه مطالب" }, ...getArticleCategories()];

  return (
    <>
      <EditorialBreadcrumb current="مجله کایا" />
      <div className="relative isolate overflow-clip border-y border-border bg-surface">
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 end-0 -z-10 w-[65%] bg-[url(/images/brand/v2/contours.svg)] bg-cover bg-center opacity-20 md:w-[42%]" />
        <div className="shell py-[clamp(1.5rem,4.2vw,4rem)]">
          <h1 className="text-[clamp(2.4rem,6.6vw,5.25rem)] leading-[1.18]">مجله کایا</h1>
          <p className={`${editorialKicker} mt-4 max-w-[42ch] font-normal text-muted-foreground before:bg-accent md:text-base`}>{journalDescription}</p>
        </div>
      </div>
      {featured && <section className="shell mt-6 md:mt-8" aria-label="مطلب منتخب"><ArticleCard article={featured} featured /></section>}
      <section id="journal-results" className="shell mt-section" aria-labelledby="journal-results-title">
        <EditorialHeading id="journal-results-title">مطالب مجله</EditorialHeading>
        <div className="mt-4 grid min-w-0 gap-4 border-y border-border py-3 lg:grid-cols-[1fr_auto] lg:items-center">
          <nav aria-label="دسته‌بندی مطالب" className="min-w-0">
            <ul className="flex flex-wrap items-center gap-1.5">
              {categories.map(({ id, label }) => <li key={id ?? "all"}>
                <Link href={journalHref({ category: id, q: query.q }, true)} prefetch={false}
                  aria-current={query.category === id ? "true" : undefined}
                  className="inline-flex min-h-touch items-center rounded-lg border border-border px-3 text-label hover:border-accent current:border-primary current:bg-primary current:text-primary-foreground">{label}</Link>
              </li>)}
            </ul>
          </nav>
          <form action={journalHref({}, true)} method="get" role="search" aria-label="جست‌وجوی مجله" className="flex min-w-0 items-center gap-2 lg:w-[19rem] xl:w-[23rem]">
            {query.category && <input type="hidden" name="category" value={query.category} />}
            <label htmlFor="journal-search" className="sr-only">جست‌وجوی مقاله</label>
            <input id="journal-search" name="q" type="search" key={query.q} defaultValue={query.q} maxLength={100}
              placeholder="جست‌وجوی مقاله" className="min-h-touch min-w-0 flex-1 rounded-lg border border-control bg-background px-3 text-label focus-visible:-outline-offset-2" />
            <button type="submit" className="action action-primary" aria-label="جست‌وجو"><Search size={18} aria-hidden="true" /></button>
          </form>
        </div>
        {query.q || query.category ? <p className="my-4 break-words text-label text-muted-foreground" role="status">
          {formatNumber(results.length)} مطلب{query.q ? <> برای «<bdi>{query.q}</bdi>»</> : ""}
        </p> : null}
        {results.length ? <div className="mt-5"><ArticleGrid articles={results} /></div> : (
          <div className="mt-5 grid min-h-48 content-center justify-items-center gap-3 rounded-panel border border-border bg-surface p-5 text-center">
            <h3 className="text-xl">مطلبی پیدا نشد.</h3>
            <ArrowLink href={journalHref({}, true)} className="action action-primary">مشاهده همه مطالب</ArrowLink>
          </div>
        )}
      </section>
      <NewsletterSection editorial />
    </>
  );
}
