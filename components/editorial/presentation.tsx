import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { ArrowLink } from "@/components/ui/primitives";
import type { ProductImage } from "@/features/products/types";
import type { ReactNode } from "react";

export const wideEditorialSizes = "(max-width: 1440px) 96vw, 1376px";
export const splitEditorialSizes = "(max-width: 767px) 96vw, (max-width: 1440px) 50vw, 688px";
export const editorialKicker = "flex items-center gap-3 text-label font-bold text-accent before:h-px before:w-8 before:shrink-0 before:bg-current";
export const editorialProse = "space-y-4 text-base leading-[2.05] text-muted-foreground";

export function EditorialBreadcrumb({ current, parent }: { current: string; parent?: { label: string; href: string } }) {
  const links = [{ label: "خانه", href: "/" }, ...(parent ? [parent] : [])];
  return (
    <nav aria-label="مسیر صفحه" className="shell">
      <ol className="flex flex-wrap items-center gap-x-3 py-1 text-label text-muted-foreground">
        {links.map(({ label, href }) => (
          <li key={href} className="flex items-center gap-3">
            <Link className="inline-flex min-h-touch items-center hover:text-accent" href={href} prefetch={false}>{label}</Link>
            <span aria-hidden="true">/</span>
          </li>
        ))}
        <li aria-current="page" className="text-foreground">{current}</li>
      </ol>
    </nav>
  );
}

export function EditorialHero({
  title, kicker, description, image, mobileImage, trail, size = "compact", focalPoint = "50% 45%",
}: {
  title: string;
  kicker?: string;
  description: string;
  image: ProductImage;
  mobileImage?: ProductImage;
  trail?: { href: string; label: string };
  size?: "compact" | "campaign";
  focalPoint?: string;
}) {
  const photoClass = "absolute inset-0 size-full object-cover";
  const pictureProps = mobileImage ? {
    desktop: getImageProps({ ...image, fill: true, sizes: "100vw", loading: "eager", fetchPriority: "high", className: photoClass, style: { objectPosition: focalPoint } }).props,
    mobile: getImageProps({ ...mobileImage, fill: true, sizes: "100vw" }).props,
  } : undefined;

  return (
    <section className={`relative isolate flex items-end overflow-clip bg-campaign text-campaign-foreground [--ring:var(--paper)] ${size === "campaign" ? "min-h-[min(34rem,78svh)] md:min-h-[clamp(30rem,69svh,48rem)]" : "min-h-[17rem] md:min-h-[clamp(19rem,43svh,26rem)]"}`}>
      {pictureProps ? (
        <picture className="absolute inset-0 -z-20">
          <source media="(max-width: 639px)" srcSet={pictureProps.mobile.srcSet} sizes={pictureProps.mobile.sizes} />
          {/* Art direction uses the optimizer props on a single picture element. */}
          <img {...pictureProps.desktop} alt={image.alt} />
        </picture>
      ) : (
        <Image src={image.src} alt={image.alt} fill sizes="100vw" loading="eager" fetchPriority="high" className="-z-20" style={{ objectPosition: focalPoint }} />
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,transparent_12%,rgb(14_14_14/.53)_54%,rgb(14_14_14/.95)_100%)] md:[background-image:linear-gradient(to_left,rgb(14_14_14/.92),rgb(14_14_14/.60)_41%,transparent_78%),linear-gradient(to_top,rgb(14_14_14/.65),transparent_65%)]" />
      <div className="shell py-10 md:py-14 lg:py-[clamp(3.75rem,9vh,7rem)]">
        {kicker && <p className={`${editorialKicker} mb-4 text-campaign-accent!`}>{kicker}</p>}
        <h1 className="max-w-[18ch] whitespace-pre-line text-[clamp(2rem,5.6vw,5.4rem)] leading-[1.19]">{title}</h1>
        <p className="mt-4 max-w-[43ch] text-base leading-[1.95] text-footer-copy md:text-lg">{description}</p>
        {trail && <ArrowLink href={trail.href} className="action mt-6 bg-campaign-button text-campaign-button-foreground hover:bg-image-accent">{trail.label}</ArrowLink>}
      </div>
    </section>
  );
}

export function EditorialFigure({ image, className = "aspect-3/2", sizes = splitEditorialSizes, caption, eager = false, focus }: {
  image: ProductImage;
  className?: string;
  sizes?: string;
  caption?: string;
  eager?: boolean;
  focus?: string;
}) {
  return (
    <figure className="min-w-0">
      <div className={`relative overflow-clip rounded-panel bg-muted ${className}`}>
        <Image src={image.src} alt={image.alt} fill sizes={sizes} loading={eager ? "eager" : undefined} fetchPriority={eager ? "high" : undefined}
          style={{ objectPosition: focus }} className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.025]" />
      </div>
      {caption && <figcaption className="mt-2 text-label text-muted-foreground">{caption}</figcaption>}
    </figure>
  );
}

export function EditorialHeading({ id, kicker, children }: { id?: string; kicker?: string; children: ReactNode }) {
  return (
    <>
      {kicker && <p className={`${editorialKicker} mb-3`}>{kicker}</p>}
      <h2 id={id} className="text-[clamp(1.55rem,3vw,2.9rem)] leading-[1.35]">{children}</h2>
    </>
  );
}
