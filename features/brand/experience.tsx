import Link from "next/link";
import { BrandMark } from "@/components/ui/brand";
import { ArrowLink } from "@/components/ui/primitives";
import { EditorialBreadcrumb, EditorialFigure, EditorialHeading, EditorialHero, editorialKicker, editorialProse, wideEditorialSizes } from "@/components/editorial/presentation";
import { formatNumber } from "@/lib/format";
import { getBrandContent } from "./service";

export function BrandExperience({ content }: { content: ReturnType<typeof getBrandContent> }) {
  const { hero, manifesto, story, philosophy, process, craftsmanship, values, invitation } = content;
  return (
    <>
      <EditorialHero {...hero} kicker="داستان کایا" trail={{ href: "#brand-story", label: "داستان ما" }} size="campaign" focalPoint="38% 42%" />
      <EditorialBreadcrumb current="داستان کایا" />
      <section className="shell py-[clamp(3rem,9vw,8rem)] text-center" aria-labelledby="brand-manifesto">
        <BrandMark className="mx-auto mb-5 w-16 text-accent" />
        <EditorialHeading id="brand-manifesto">{manifesto.title}</EditorialHeading>
        <p className="mx-auto mt-5 max-w-[54ch] text-base leading-[2.05] text-muted-foreground md:text-lg">{manifesto.text}</p>
      </section>
      <section id="brand-story" className="shell grid items-center gap-6 md:grid-cols-[1.15fr_1fr] md:gap-[clamp(2rem,6vw,7rem)]" aria-labelledby="brand-story-title">
        <EditorialFigure image={story.image} className="aspect-5/4 md:aspect-4/3" />
        <div>
          <EditorialHeading id="brand-story-title" kicker="از دل چشم‌اندازها">{story.title}</EditorialHeading>
          <div className={`${editorialProse} mt-5`}>{story.paragraphs.map((text) => <p key={text}>{text}</p>)}</div>
        </div>
      </section>
      <section className="relative isolate mt-section overflow-clip border-y border-border bg-surface py-[clamp(2.5rem,7vw,6rem)]" aria-labelledby="brand-philosophy">
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 end-0 -z-10 w-1/2 bg-[url(/images/brand/v2/contours.svg)] bg-cover bg-center opacity-15" />
        <div className="shell">
          <EditorialHeading id="brand-philosophy">فلسفهٔ کایا</EditorialHeading>
          <ul className="mt-7 grid gap-5 md:grid-cols-3 md:gap-9">
            {philosophy.map(({ title, text }) => <li className="border-t border-control pt-4" key={title}>
              <h3 className="text-xl">{title}</h3><p className="mt-2 text-muted-foreground">{text}</p>
            </li>)}
          </ul>
        </div>
      </section>
      <section className="shell mt-section" aria-labelledby="brand-process">
        <EditorialHeading id="brand-process" kicker="فرایند مفهومی طراحی">{process.title}</EditorialHeading>
        <div className="mt-6 grid items-center gap-5 md:grid-cols-[1.15fr_1fr] md:gap-[clamp(2rem,5vw,6rem)]">
          <EditorialFigure image={process.image} className="aspect-5/4 md:aspect-square" />
          <ol className="divide-y divide-border border-y border-border">
            {process.steps.map(({ title, text }, index) => <li key={title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-2 py-4">
              <span aria-hidden="true" className="text-label text-accent">{formatNumber(index + 1)}</span>
              <div><h3 className="text-lg">{title}</h3><p className="mt-1 text-label leading-[1.9] text-muted-foreground md:text-base">{text}</p></div>
            </li>)}
          </ol>
        </div>
      </section>
      <section id="craftsmanship" className="shell mt-section" aria-labelledby="brand-craft">
        <EditorialHeading id="brand-craft" kicker="پارچه و طراحی">{craftsmanship.title}</EditorialHeading>
        <p className="mt-3 max-w-[60ch] leading-[2] text-muted-foreground">{craftsmanship.text}</p>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-[2fr_1fr] md:gap-4">
          <div className="col-span-2 md:relative md:col-span-1 md:row-span-2 md:[&>figure]:absolute md:[&>figure]:inset-0">
            <EditorialFigure image={craftsmanship.images[0]} className="aspect-3/2 md:aspect-auto md:h-full" sizes="(max-width: 767px) 96vw, 65vw" />
          </div>
          {craftsmanship.images.slice(1).map((image) => <EditorialFigure key={image.src} image={image} className="aspect-3/2" sizes="(max-width: 767px) 47vw, 32vw" />)}
        </div>
      </section>
      <section className="shell mt-section" aria-labelledby="brand-values">
        <EditorialHeading id="brand-values">ارزش‌های کایا</EditorialHeading>
        <dl className="mt-5 grid border-y border-border md:grid-cols-3 md:gap-8">
          {values.map(({ title, text }) => <div key={title} className="border-b border-border py-5 last:border-0 md:border-0">
            <dt className="font-bold text-accent">{title}</dt><dd className="mt-2 text-muted-foreground">{text}</dd>
          </div>)}
        </dl>
      </section>
      <section className="shell mt-section" aria-labelledby="brand-invitation">
        <div className="relative isolate grid min-h-[22rem] content-end overflow-clip rounded-panel bg-campaign p-[clamp(1.25rem,5vw,5rem)] text-campaign-foreground [--ring:var(--paper)] md:min-h-[25rem]">
          <div className="absolute inset-0 -z-20 [&_figure]:h-full" aria-hidden="true">
            <EditorialFigure image={{ ...invitation.image, alt: "" }} className="h-full" sizes={wideEditorialSizes} />
          </div>
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(14_14_14/.98),rgb(14_14_14/.60)_60%,transparent)]" />
          <p className={`${editorialKicker} mb-3 text-campaign-accent!`}>مجموعه‌های کایا</p>
          <EditorialHeading id="brand-invitation">{invitation.title}</EditorialHeading>
          <p className="mt-3 text-footer-copy">{invitation.text}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <ArrowLink href="/collections" className="action bg-campaign-button text-campaign-button-foreground hover:bg-image-accent">مشاهده مجموعه‌ها</ArrowLink>
            <Link href="/products" prefetch={false} className="action border-footer-copy hover:bg-campaign">مشاهده محصولات</Link>
          </div>
        </div>
      </section>
    </>
  );
}
