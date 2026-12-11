import Link from "next/link";
import { Suspense } from "react";
import { FaqList, FaqSearch } from "@/features/help-center/faq";
import { HelpCta, HelpHeader, helpMetadata, helpPanel } from "@/features/help-center/presentation";
import { faqHref, helpCategories, parseFaqQuery, searchFaq } from "@/features/help-center/service";
import { formatNumber } from "@/lib/format";

const title = "سوالات متداول";
const description = "هر چیزی که قبل و بعد از خرید از کایا باید بدونی.";
export const metadata = helpMetadata(title, description);

type Query = Promise<{ category?: string | string[]; q?: string | string[] }>;

async function Results({ searchParams }: { searchParams: Query }) {
  const query = parseFaqQuery(await searchParams);
  const entries = searchFaq(query);
  return <div className="grid items-start gap-5 lg:grid-cols-[minmax(11rem,1fr)_minmax(0,3fr)]">
    <nav aria-label="دسته‌بندی سوالات">
      <h2 className="mb-2 text-label font-bold text-muted-foreground">دسته‌بندی</h2>
      <ul className="flex flex-wrap gap-2 lg:grid">
        {[{ id: undefined, title: "همهٔ سوالات" }, ...helpCategories].map(({ id, title }) => {
          const active = query.category === id;
          return <li key={id ?? "all"}><Link prefetch={false} href={faqHref({ ...query, category: id })} aria-current={active ? "page" : undefined}
            className={`flex min-h-touch items-center rounded-panel border px-3 py-2 text-label ${active ? "border-accent bg-muted font-bold text-accent" : "border-border hover:border-accent"}`}>{title}</Link></li>;
        })}
      </ul>
    </nav>
    <section className="grid min-w-0 gap-4">
      <FaqSearch key={faqHref(query)} query={query} />
      <h2 className="text-label text-muted-foreground">{formatNumber(entries.length)} پاسخ</h2>
      {entries.length ? <FaqList entries={entries} /> : <div className={`${helpPanel} grid gap-3`}>
        <h3 className="text-lg">پاسخ موردنظرت پیدا نشد.</h3>
        <p className="text-muted-foreground">عبارت دیگری جست‌وجو کن یا از طریق پشتیبانی با کایا در ارتباط باش.</p>
        <div className="flex flex-wrap gap-2">
          <Link href="/faq" className="action action-primary">پاک کردن فیلترها</Link>
          <Link href="/support" className="action border-control">ارتباط با پشتیبانی</Link>
        </div>
      </div>}
    </section>
  </div>;
}

export default function FaqPage({ searchParams }: { searchParams: Query }) {
  return <>
    <HelpHeader title={title} description={description} />
    <div className="shell grid gap-8 md:gap-12">
      <Suspense fallback={<div className="min-h-56 text-muted-foreground" role="status">در حال بارگذاری پاسخ‌ها…</div>}>
        <Results searchParams={searchParams} />
      </Suspense>
      <HelpCta />
    </div>
  </>;
}
