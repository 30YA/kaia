import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { faqHref, publishedFaq, type FaqQuery } from "./service";
import { FaqFragment } from "./faq-fragment";

export function FaqSearch({ query, hero = false }: { query?: FaqQuery; hero?: boolean }) {
  return <form action="/faq" method="get" role="search" aria-label="جست‌وجوی سوالات متداول" className="flex max-w-xl flex-wrap gap-2">
    {query?.category && <input type="hidden" name="category" value={query.category} />}
    <label className="min-w-[min(100%,14rem)] flex-1">
      <span className="sr-only">عبارت جست‌وجو</span>
      <input type="search" name="q" maxLength={100} defaultValue={query?.q}
        className={`min-h-12 w-full rounded-panel border border-control bg-background px-3 text-label text-foreground ${hero ? "placeholder:text-muted-foreground" : ""}`}
        placeholder="مثلاً هزینه ارسال، انتخاب سایز یا پیگیری سفارش…" />
    </label>
    <button className="action action-primary min-h-12"><Search size={17} aria-hidden="true" />جست‌وجو</button>
  </form>;
}

export function FaqList({ entries }: { entries: ReturnType<typeof publishedFaq> }) {
  return <div className="divide-y divide-border border-y border-border">
    {entries.map(({ slug, question, answer, links }) => <details key={slug} id={slug} className="group scroll-mt-32 open:bg-surface target:scroll-mt-32">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-3 py-3 font-bold hover:text-accent [&::-webkit-details-marker]:hidden">
        {question}<Plus size={19} className="shrink-0 text-accent motion-safe:transition-transform group-open:rotate-45" aria-hidden="true" />
      </summary>
      <div className="max-w-3xl px-3 pb-4 leading-loose text-muted-foreground">
        <p>{answer}</p>
        {links.map(({ href, label }) => <Link key={href} href={href} prefetch={false} className="inline-flex min-h-touch items-center text-accent underline underline-offset-4">{label}</Link>)}
      </div>
    </details>)}
    <FaqFragment />
  </div>;
}

export function FeaturedFaq({ limit = 4 }: { limit?: number }) {
  return <section className="grid gap-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-xl md:text-2xl">سوالات پرتکرار</h2>
      <Link href={faqHref()} className="inline-flex min-h-touch items-center text-label text-accent underline underline-offset-4">همهٔ سوالات متداول</Link>
    </div>
    <FaqList entries={publishedFaq().filter(({ featured }) => featured).slice(0, limit)} />
  </section>;
}
