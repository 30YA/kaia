import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { BrandMark, Logo } from "@/components/ui/brand";
import { ThemePreferences, ThemeToggle } from "@/features/theme/theme-toggle";

export function AuthShell({ children }: { children: ReactNode }) {
  const { props: { srcSet } } = getImageProps({
    src: "/images/hero/v2/campaign-mobile-800.webp", alt: "", width: 800, height: 1000, sizes: "55vw",
  });

  return (
    <div className="grid min-h-svh grid-rows-[auto_auto_minmax(0,1fr)] bg-background max-lg:[@media(height<480px)]:grid-rows-[auto_minmax(0,1fr)] lg:grid-cols-[minmax(0,44fr)_minmax(0,56fr)] lg:grid-rows-[auto_minmax(0,1fr)]">
      <header className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-[7px] pt-[max(9px,env(safe-area-inset-top))] pb-[9px] ps-[max(18px,env(safe-area-inset-right))] pe-[max(18px,env(safe-area-inset-left))] lg:col-start-1 lg:row-start-1 lg:px-[clamp(18px,2.5vw,42px)] lg:pt-[max(19px,env(safe-area-inset-top))] lg:pb-3">
        <Link href="/" className="inline-flex min-h-touch items-center gap-[5px] text-caption text-muted-foreground hover:text-accent lg:text-label [&>svg]:shrink-0"><ArrowRight size={17} aria-hidden="true" />بازگشت به فروشگاه</Link>
        <Logo className="[&>svg]:w-[clamp(80px,17vw,124px)]!" />
        <div className="flex items-center justify-self-end rounded-panel border border-border max-[430px]:[&>label]:hidden" aria-label="تنظیمات تم" role="group"><ThemeToggle /><ThemePreferences compact /></div>
      </header>
      <figure data-auth-visual className="relative isolate min-h-[clamp(65px,20vw,124px)] overflow-hidden rounded-panel bg-campaign ms-[max(18px,env(safe-area-inset-right))] me-[max(18px,env(safe-area-inset-left))] max-lg:[@media(height<480px)]:hidden lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:m-0 lg:rounded-none lg:after:pointer-events-none lg:after:absolute lg:after:inset-x-0 lg:after:top-[48%] lg:after:bottom-0 lg:after:bg-[linear-gradient(transparent,var(--campaign-base))]">
        <picture>
          <source media="(min-width: 1024px)" srcSet={srcSet} sizes="55vw" />
          <Image src="/images/brand/v2/trail.webp" alt="" fill sizes="100vw" className="object-[50%_43%] lg:object-[50%_41%]" />
        </picture>
        <figcaption className="absolute inset-x-[clamp(24px,5vw,70px)] bottom-[clamp(27px,6vh,75px)] z-1 hidden justify-items-start gap-2 text-[clamp(1.75rem,3.9vw,3.5rem)] leading-[1.25] font-bold text-campaign-foreground lg:grid">
          <BrandMark className="w-12 text-campaign-accent" />
          <p>بیشتر از یک لباس،<br />یک هویت.</p>
        </figcaption>
      </figure>
      <div className="grid w-full min-w-0 max-w-[calc(420px+2*var(--auth-gutter))] content-start justify-self-center [--auth-gutter:20px] pt-[clamp(25px,5vw,42px)] pb-[max(40px,env(safe-area-inset-bottom))] ps-[max(var(--auth-gutter),env(safe-area-inset-right))] pe-[max(var(--auth-gutter),env(safe-area-inset-left))] lg:col-start-1 lg:row-start-2 lg:content-center lg:[--auth-gutter:26px] lg:pt-[30px] lg:pb-[clamp(40px,8vh,86px)]">{children}</div>
    </div>
  );
}

export function AuthSkeleton({ className = "" }: { className?: string }) {
  return (
    <section data-auth-skeleton className={`min-h-[230px] ${className}`} role="status">
      <span className="sr-only">در حال بررسی نشست…</span>
      <div aria-hidden="true" className="grid gap-4">
        <div className="h-10 w-3/4 rounded bg-muted" />
        <div className="h-5 w-4/5 rounded bg-muted" />
        <div className="mt-3 h-13 rounded-panel border border-border bg-muted" />
        <div className="h-13 rounded-panel bg-muted" />
      </div>
    </section>
  );
}
