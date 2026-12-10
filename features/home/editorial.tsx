import Image from "next/image";
import { ArrowLink } from "@/components/ui/primitives";
import { BrandMark } from "@/components/ui/brand";
import { brandValues } from "./content";
import { Newsletter } from "./newsletter";

export function Editorial() {
  return (
    <>
      <section id="about" className="shell mt-section" aria-labelledby="about-title">
        <div className="relative isolate flex min-h-[320px] items-end overflow-clip rounded-panel border border-footer-line bg-campaign text-campaign-foreground wide:min-h-[385px] wide:items-center">
          <Image className="-z-20 object-[45%_52%]" src="/images/brand/v2/trail.webp"
            alt="کوهنوردی روی خط‌الرأس، روبه‌روی دره‌های مه‌گرفته و نور افق"
            fill sizes="(max-width: 1440px) 94vw, 1336px" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_top,var(--campaign-base)_3%,transparent_95%)] wide:[background-image:var(--campaign-gradient)]" />
          <div className="p-5 wide:w-[55%] wide:p-10 xl:p-14">
            <BrandMark className="mb-3 w-16 text-campaign-accent" />
            <h2 id="about-title">داستان کایا</h2>
            <p className="mt-3 max-w-[45ch] text-label leading-[1.95] text-footer-copy wide:text-base">کایا از طبیعت و کوه الهام می‌گیرد. سادگی، قدرت و اصالت برای کسانی که مسیر خودشان را می‌سازند.</p>
            <ArrowLink href="/about" className="action mt-4 border-footer-line hover:border-campaign-accent">داستان کایا را بخوان</ArrowLink>
          </div>
        </div>
      </section>
      <section id="values" className="shell mt-section" aria-labelledby="quality-title">
        <div className="grid overflow-clip rounded-panel border border-border bg-surface wide:grid-cols-2">
          <div className="relative row-start-1 min-h-44 wide:col-start-2 wide:min-h-[240px]">
            <Image className="object-[50%_56%]" src="/images/brand/v2/stitch.webp"
              alt="نمای نزدیک از دوخت پارچهٔ زغالی و گلدوزی طرح قله" fill
              sizes="(max-width: 640px) 94vw, 680px" />
          </div>
          <div className="self-center p-5 wide:p-10">
            <p className="mb-2 flex items-center gap-2 text-label text-accent before:h-px before:w-5 before:bg-current">پارچه و طراحی</p>
            <h2 id="quality-title">کیفیت، در جزئیات است.</h2>
            <p className="mt-3 max-w-[44ch] text-label leading-[1.9] text-muted-foreground">از بافت پارچه تا خطوط چاپ، جزئیاتی که به لباس روزمره شخصیت می‌دهند.</p>
          </div>
        </div>
        <ul className="mt-3 grid gap-card-gap wide:grid-cols-3" aria-label="ارزش‌های کایا">
          {brandValues.map(({ title, description, image }) => <li className="grid min-h-[88px] grid-cols-[80px_minmax(0,1fr)] items-center gap-3 overflow-clip rounded-panel border border-border bg-surface" key={title}>
            <div className="relative self-stretch"><Image src={image} alt="" fill sizes="80px" /></div>
            <div className="py-2 pe-2"><h3 className="text-product">{title}</h3><p className="text-caption text-muted-foreground">{description}</p></div>
          </li>)}
        </ul>
      </section>
    </>
  );
}

export function NewsletterSection({ editorial = false }: { editorial?: boolean }) {
  return (
    <section className="shell mt-section" aria-labelledby="newsletter-title">
      <div className="relative isolate grid items-center gap-4 overflow-clip rounded-panel border border-footer-line bg-campaign p-5 text-campaign-foreground wide:grid-cols-2 wide:gap-8 wide:p-9">
        <Image aria-hidden="true" src="/images/brand/v2/stitch.webp" alt="" fill className="-z-20 object-[50%_57%] opacity-35" sizes="(max-width: 640px) 94vw, 1336px" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 [background-image:var(--campaign-gradient)]" />
        <div>
          <h2 id="newsletter-title">{editorial ? "داستان‌های تازه کایا رو از دست نده." : "از تازه‌های کایا باخبر شو."}</h2>
          <p className="mt-2 text-label text-footer-copy">{editorial ? "از مجموعه‌های جدید، داستان‌های طراحی و مطالب تازه باخبر شو." : "از طرح‌های تازه، مجموعه‌ها و پیشنهادهای کایا باخبر شو."}</p>
          <small id="newsletter-details" className="mt-1 block text-caption text-footer-copy">فرم نمایشی است و اطلاعات به سرور ارسال نمی‌شود.</small>
        </div>
        <Newsletter />
      </div>
    </section>
  );
}
