import Link from "next/link";
import { HelpCta, HelpHeader } from "../help-center/presentation";
import type { HelpSection } from "./content";

export function PolicyLayout({ title, description, notice, sections }: {
  title: string; description: string; notice?: string; sections: readonly HelpSection[];
}) {
  const links = <ul className="grid gap-1">{sections.map(({ id, title }) => <li key={id}>
    <a href={`#${id}`} className="flex min-h-touch items-center px-3 text-label hover:text-accent">{title}</a>
  </li>)}</ul>;

  return <>
    <HelpHeader title={title} description={description} />
    <div className="shell grid gap-8">
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(12rem,1fr)_minmax(0,3fr)]">
        <nav aria-label="فهرست مطالب" className="rounded-panel border border-border bg-surface">
          <details className="lg:hidden">
            <summary className="min-h-touch cursor-pointer p-3 font-bold">فهرست مطالب</summary>{links}
          </details>
          <div className="hidden p-3 lg:block"><p className="px-3 py-2 font-bold">فهرست مطالب</p>{links}</div>
        </nav>
        <article className="grid max-w-[46rem] gap-6">
          {notice && <p className="border-s-2 border-accent bg-muted p-4 leading-loose text-muted-foreground">{notice}</p>}
          {sections.map(({ id, title, paragraphs, steps, links }) => <section key={id} id={id} className="grid scroll-mt-32 gap-2 border-b border-border pb-5">
            <h2 className="text-xl">{title}</h2>
            {paragraphs?.map((text) => <p key={text} className="leading-loose text-muted-foreground">{text}</p>)}
            {steps && <ol className="grid list-decimal gap-2 ps-6 leading-loose marker:font-bold marker:text-accent">
              {steps.map((text) => <li key={text}>{text}</li>)}
            </ol>}
            {links?.map(({ href, label }) => <Link key={href} href={href} className="inline-flex min-h-touch w-fit items-center text-accent underline underline-offset-4">{label}</Link>)}
          </section>)}
        </article>
      </div>
      <HelpCta />
    </div>
  </>;
}
