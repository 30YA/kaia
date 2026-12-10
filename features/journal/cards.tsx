import Link from "next/link";
import { ArrowLink } from "@/components/ui/primitives";
import { EditorialFigure, editorialKicker } from "@/components/editorial/presentation";
import { formatDate, formatNumber } from "@/lib/format";
import { readingTime } from "./content";
import { articleHref } from "./query";
import { articleCategories, type Article } from "./types";

export function ArticleByline({ article, author = false }: { article: Article; author?: boolean }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-label text-muted-foreground [&>li+li]:before:me-3 [&>li+li]:before:text-accent [&>li+li]:before:content-['·']">
      {author && <li>{article.author}</li>}
      <li><time dateTime={article.publishedAt}>{formatDate(Date.parse(article.publishedAt))}</time></li>
      <li>{formatNumber(readingTime(article))} دقیقه مطالعه</li>
    </ul>
  );
}

export function ArticleCard({ article, featured = false }: { article: Article; featured?: boolean }) {
  const href = articleHref(article.slug);
  const Title = featured ? "h2" : "h3";
  return (
    <article className={`group min-w-0 overflow-clip rounded-panel border border-border bg-surface ${featured ? "grid md:grid-cols-[1.25fr_1fr]" : "flex h-full flex-col"}`}>
      <Link href={href} aria-label={article.title} prefetch={false} className="block h-full focus-visible:-outline-offset-4">
        <EditorialFigure image={article.cover} focus={article.coverFocus}
          className={featured ? "aspect-4/3 md:aspect-8/5 md:min-h-full" : "aspect-3/2"}
          sizes={featured ? "(max-width: 767px) 96vw, (max-width: 1440px) 54vw, 762px" : "(max-width: 639px) 96vw, (max-width: 1023px) 47vw, (max-width: 1440px) 31vw, 447px"}
          eager={featured} />
      </Link>
      <div className={featured ? "self-center p-[clamp(1.25rem,4vw,4rem)]" : "flex flex-1 flex-col p-5"}>
        <p className={`${editorialKicker} mb-2`}>{featured ? "مطلب منتخب · " : ""}{articleCategories[article.category]}</p>
        <Title className={featured ? "text-[clamp(1.65rem,3.8vw,3.25rem)] leading-[1.4]" : "text-[clamp(1.2rem,2vw,1.55rem)] leading-[1.45]"}>{article.title}</Title>
        <p className="mt-3 mb-4 text-label leading-[1.95] text-muted-foreground md:text-base">{article.excerpt}</p>
        <div className="mt-auto"><ArticleByline article={article} /></div>
        <ArrowLink href={href} className="mt-2 inline-flex min-h-touch items-center gap-2 font-bold text-accent hover:underline">مطالعه مقاله</ArrowLink>
      </div>
    </article>
  );
}

export function ArticleGrid({ articles }: { articles: readonly Article[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((article) => <li key={article.id} className="min-w-0"><ArticleCard article={article} /></li>)}
    </ul>
  );
}
