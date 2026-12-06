import { catalogPath } from "../products/catalog/query";
import Image from "next/image";
import { ArrowLink } from "@/components/ui/primitives";
import { benefits } from "./content";

export function Campaign() {
  return (
    <>
      <section className="shell max-wide:px-0 wide:pt-4" aria-labelledby="campaign-title">
        <div className="relative isolate grid grid-cols-1 items-center overflow-clip bg-campaign wide:flex wide:min-h-[clamp(350px,34vw,514px)] wide:rounded-panel">
          <picture className="relative block aspect-[1.43] overflow-clip wide:absolute wide:inset-0 wide:-z-20 wide:aspect-auto">
            <source media="(max-width: 640px)" srcSet="/images/hero/campaign-mobile-480.webp 480w, /images/hero/campaign-mobile.webp 800w" sizes="100vw" />
            <Image className="object-[50%_45%] wide:object-[46%_45%]" src="/images/hero/campaign.webp" alt="مدلی با تیشرت کرم کایا و چاپ کوهستان و خورشید" fill sizes="(max-width: 1440px) 96vw, 1360px" loading="eager" fetchPriority="high" />
          </picture>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 hidden wide:block [background-image:var(--campaign-gradient)]"
          />
          <div className="relative bg-muted ps-[max(var(--gutter),env(safe-area-inset-right))] pe-[max(var(--gutter),env(safe-area-inset-left))] pt-6 pb-[26px] text-foreground before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:hidden before:h-[clamp(96px,39vw,180px)] before:[background-image:var(--campaign-mobile-gradient)] dark:max-wide:before:block wide:max-w-[65%] wide:bg-transparent wide:p-[clamp(28px,5.4vw,80px)] wide:text-campaign-foreground">
            <p className="mb-2 flex items-center gap-[9px] text-label font-bold text-accent wide:mb-3 wide:text-campaign-accent"><span className="h-px w-6 bg-current" />کالکشن تازه کایا</p>
            <h1 id="campaign-title" className="mb-2 text-[clamp(2.25rem,9.5vw,3.4rem)] leading-[1.2] wide:mb-3 wide:text-[length:var(--text-hero)]">هنر را زندگی کن.</h1>
            <p className="text-[clamp(.95rem,1.4vw,1.22rem)] leading-[1.75]">تیشرت‌ها و هودی‌هایی با طراحی اختصاصی،<br className="max-wide:hidden" /> برای هر روز و هر داستان.</p>
            <div className="mt-4 flex flex-wrap gap-2.5 wide:mt-6">
              <ArrowLink href={catalogPath} className="action action-primary wide:bg-campaign-button wide:text-campaign-button-foreground">مشاهده محصولات</ArrowLink>
              <a className="action border-current" href="#collections">کشف مجموعه‌ها</a>
            </div>
          </div>
        </div>
      </section>
      <section className="shell" aria-label="مزیت‌های خرید از کایا">
        <ul className="grid grid-cols-2 border-b border-border py-2 wide:grid-cols-4 wide:py-[18px]">
          {benefits.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex items-center gap-2.5 border-border px-2 py-[9px] max-wide:even:border-s max-wide:[&:nth-child(n+3)]:border-t wide:justify-center wide:gap-3.5 wide:px-3 wide:py-1.5 wide:[&+li]:border-s">
              <Icon className="shrink-0 max-wide:w-[23px]" size={28} strokeWidth={1.45} aria-hidden="true" />
              <div><strong className="block text-label">{title}</strong><p className="text-caption text-muted-foreground">{description}</p></div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
