import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { EditorialBreadcrumb } from "@/components/editorial/presentation";
import { BrandMark } from "@/components/ui/brand";
import type { HelpLink } from "./service";

export const supportLink = { href: "/support", label: "مرکز پشتیبانی" };
export const helpPanel = "min-w-0 rounded-panel border border-border bg-surface p-[clamp(1rem,2.4vw,2rem)]";

export function helpMetadata(title: string, description: string, draft = false): Metadata {
  return { title: `${title} | کایا`, description, openGraph: { title: `${title} | کایا`, description },
    ...(draft ? { robots: { index: false, follow: false } } : {}) };
}

export function HelpHero({ title, description, children, image = "/images/brand/v2/alpine.webp" }: {
  title: string; description: string; children?: ReactNode; image?: string;
}) {
  return <section className="relative isolate flex min-h-44 items-center overflow-clip bg-campaign text-campaign-foreground [--ring:var(--paper)] md:min-h-66">
    <Image src={image} alt="" fill sizes="100vw" fetchPriority="high" loading="eager" className="-z-20 object-cover object-[42%_44%]" />
    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_left,rgb(14_14_14/.94),rgb(14_14_14/.7)_52%,rgb(14_14_14/.25))]" />
    <div className="shell py-7 md:py-10">
      <BrandMark className="mb-3 w-9 text-campaign-accent md:w-12" />
      <h1 className="text-[clamp(1.7rem,4vw,3.8rem)] leading-tight">{title}</h1>
      <p className="mt-2 max-w-xl leading-loose text-footer-copy">{description}</p>
      {children}
    </div>
  </section>;
}

export function HelpHeader({ title, description, parent = supportLink }: {
  title: string; description: string; parent?: HelpLink;
}) {
  return <>
    <EditorialBreadcrumb current={title} parent={parent} />
    <header className="shell py-6 md:py-10">
      <h1 className="text-[length:var(--text-page)] leading-tight">{title}</h1>
      <p className="mt-3 max-w-2xl leading-loose text-muted-foreground">{description}</p>
    </header>
  </>;
}

export function HelpLinks({ links }: { links: readonly HelpLink[] }) {
  return <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
    {links.map(({ href, label }) => <li key={href}>
      <Link href={href} prefetch={false} className="flex min-h-touch items-center justify-between gap-2 rounded-panel border border-border bg-surface px-4 py-2.5 hover:border-accent hover:text-accent">
        {label}<ArrowLeft className="shrink-0 text-accent" size={17} aria-hidden="true" />
      </Link>
    </li>)}
  </ul>;
}

export function HelpCta({ contact = true }: { contact?: boolean }) {
  return <section className={`${helpPanel} flex flex-wrap items-center justify-between gap-4`}>
    <div><h2 className="text-lg">هنوز سوالی داری؟</h2><p className="mt-1 text-label text-muted-foreground">برای راهنمایی بیشتر با کایا همراه شو.</p></div>
    <div className="flex flex-wrap gap-2">
      {contact && <Link href="/contact" className="action border-control hover:bg-hover">ارتباط با ما</Link>}
      <Link href="/account/support/new" className="action action-primary">ثبت درخواست پشتیبانی</Link>
    </div>
  </section>;
}
