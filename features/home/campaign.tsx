import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { ArrowLink } from "@/components/ui/primitives";
import { BrandMark } from "@/components/ui/brand";
import { catalogHref } from "../products/catalog/query";
import { benefits } from "./content";

export function Campaign() {
  return (
    <section className="relative isolate overflow-hidden bg-campaign text-campaign-foreground" aria-labelledby="campaign-title">
      <picture className="relative block h-[clamp(280px,80vw,400px)] overflow-hidden wide:absolute wide:inset-0 wide:-z-20 wide:h-auto">
        <source media="(max-width: 640px)" type="image/avif" sizes="100vw"
          srcSet="/images/hero/v2/campaign-mobile-480.avif 480w, /images/hero/v2/campaign-mobile-800.avif 800w" />
        <source media="(max-width: 640px)" sizes="100vw"
          srcSet="/images/hero/v2/campaign-mobile-480.webp 480w, /images/hero/v2/campaign-mobile-800.webp 800w" />
        <source sizes="100vw" srcSet="/images/hero/v2/campaign-960.webp 960w, /images/hero/v2/campaign-1440.webp 1440w, /images/hero/v2/campaign-1920.webp 1920w" />
        <Image src="/images/hero/v2/campaign-1440.webp" fill unoptimized loading="eager" fetchPriority="high"
          className="object-[50%_14%] wide:object-[36%_48%] xl:object-center"
          alt="مدلی با هودی مشکی کایا، رو به قله‌ای برفی در میان ابرهای کوهستان" />
      </picture>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 hidden wide:block [background-image:var(--campaign-gradient)]" />
      <div className="shell flex wide:min-h-[clamp(380px,37vw,570px)] wide:items-center">
        <div className="relative w-full pt-1 pb-8 before:pointer-events-none before:absolute before:inset-x-[calc(-1*var(--gutter))] before:bottom-full before:h-[120px] before:[background-image:var(--campaign-mobile-gradient)] wide:max-w-[52%] wide:py-12 wide:before:hidden">
          <BrandMark className="mb-3 w-14 text-campaign-accent wide:mb-5 wide:w-[72px]" />
          <h1 id="campaign-title" className="text-[clamp(2.05rem,8vw,3rem)] leading-[1.24] wide:text-[length:var(--text-hero)] wide:leading-[1.2]">
            بیشتر از لباس،<br />یک <span className="text-campaign-accent">هویت.</span>
          </h1>
          <p className="mt-3 max-w-[43ch] text-label leading-[1.9] text-footer-copy wide:mt-5 wide:text-base">
            کایا، الهام‌گرفته از کوه؛ ترکیبی از سادگی، کیفیت و سبک زندگی آزاد.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2 wide:mt-7 wide:gap-3">
            <ArrowLink href={catalogHref({ sort: "newest" })} className="action bg-campaign-button text-campaign-button-foreground hover:bg-image-accent">مشاهده مجموعه جدید</ArrowLink>
            <a href="#about" className="action border-footer-line hover:border-campaign-accent">داستان کایا</a>
          </div>
        </div>
      </div>
      <a href="#categories" aria-label="رفتن به دسته‌بندی محصولات" className="absolute start-1/2 bottom-4 hidden size-touch translate-x-1/2 place-items-center rounded-full border border-footer-line text-campaign-accent hover:border-campaign-accent lg:grid"><ArrowDown size={17} aria-hidden="true" /></a>
    </section>
  );
}

export function TrustBenefits() {
  return (
    <section className="shell mt-section" aria-label="مزیت‌های خرید از کایا">
      <ul className="grid grid-cols-2 border-y border-border py-3 wide:grid-cols-4 wide:py-5">
        {benefits.map(({ icon: Icon, title, description }) => (
          <li key={title} className="flex items-center gap-2 border-border px-2 py-2.5 max-wide:even:border-s max-wide:[&:nth-child(n+3)]:border-t wide:justify-center wide:gap-3.5 wide:[&+li]:border-s">
            <Icon className="shrink-0 text-accent max-wide:w-[23px]" size={27} strokeWidth={1.4} aria-hidden="true" />
            <div><strong className="block text-label">{title}</strong><p className="text-caption text-muted-foreground">{description}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
