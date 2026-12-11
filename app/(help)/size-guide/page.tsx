import Link from "next/link";
import { Suspense } from "react";
import { HelpCta, HelpHeader, HelpLinks, helpMetadata, helpPanel } from "@/features/help-center/presentation";
import { faqHref } from "@/features/help-center/service";
import { catalogHref } from "@/features/products/catalog/query";
import { sizeGuides } from "@/features/products/detail/content";
import { SizeGuideTable } from "@/features/products/detail/size-guide";
import { getCategories } from "@/features/products/service";

const title = "راهنمای سایزبندی تیشرت و هودی";
const description = "با چند اندازه‌گیری ساده، انتخاب دقیق‌تری داشته باش.";
export const metadata = helpMetadata(title, description);
type Query = Promise<{ type?: string | string[] }>;

async function Guide({ searchParams }: { searchParams: Query }) {
  const { type } = await searchParams;
  const categories = getCategories();
  const category = categories.find(({ id }) => id === type) ?? categories[0];
  return <section className={`${helpPanel} grid gap-5`}>
    <nav aria-label="نوع لباس" className="flex flex-wrap gap-2">
      {categories.map(({ id, name }) => <Link key={id} href={`/size-guide?type=${id}`} prefetch={false}
        aria-current={id === category.id ? "page" : undefined} className={`action ${id === category.id ? "action-primary" : "border-control hover:bg-hover"}`}>{name}</Link>)}
    </nav>
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <figure className="grid justify-items-center gap-2 rounded-panel border border-border bg-muted p-5 text-accent">
        <svg viewBox="0 0 220 165" className="w-full max-w-60" role="img" aria-label="روش اندازه‌گیری عرض سینه و قد لباس روی سطح صاف">
          <path d="M75 26 48 32 20 57 40 83 63 69v77h94V69l23 14 20-26-28-25-27-6c-8 19-62 19-70 0Z" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M69 78h82m-77-5-5 5 5 5m72-10 5 5-5 5M96 45v94m-5-89 5-5 5 5m-10 84 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 2" />
        </svg>
        <figcaption className="text-center text-label text-muted-foreground">خط افقی عرض سینه و خط عمودی قد لباس را نشان می‌دهد.</figcaption>
      </figure>
      <div className="min-w-0">
        <h2 className="mb-3 text-xl">اندازه‌های نمونهٔ {category.name}</h2>
        <SizeGuideTable guide={sizeGuides[category.id]} />
        <p className="mt-3 text-label leading-loose text-muted-foreground">این اندازه‌ها مربوط به خود لباس هستند. برای انتخاب نهایی، راهنمای اختصاصی صفحهٔ محصول را در اولویت بگذار.</p>
      </div>
    </div>
    <Link href={catalogHref({ category: [category.id] })} className="action action-primary justify-self-start">مشاهدهٔ {category.name}</Link>
  </section>;
}

export default function SizeGuidePage({ searchParams }: { searchParams: Query }) {
  return <>
    <HelpHeader title="سایز مناسب خودت رو پیدا کن." description={description} />
    <div className="shell grid gap-6">
      <Suspense fallback={<div role="status" className="min-h-64">در حال بارگذاری راهنمای سایز…</div>}><Guide searchParams={searchParams} /></Suspense>
      <HelpLinks links={[{ href: faqHref({}, "choose-size"), label: "روش انتخاب سایز" }, { href: faqHref({}, "measure-garment"), label: "تفاوت اندازهٔ بدن و لباس" }]} />
      <HelpCta />
    </div>
  </>;
}
