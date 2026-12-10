import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/ui/brand";

export const accountCard = "min-w-0 rounded-panel border border-border bg-surface p-[clamp(14px,2vw,24px)]";
export const accountButton = "action whitespace-normal border-control hover:bg-hover";
export const accountField = "min-h-touch w-full min-w-0 rounded-lg border border-control bg-background px-3 py-2 text-foreground aria-invalid:border-error";

export function AccountTitle({ title, children }: { title: string; children?: ReactNode }) {
  return <header className="mb-5 grid gap-1"><h1 className="text-[clamp(1.45rem,3vw,2.1rem)] leading-snug">{title}</h1>{children && <div className="text-label text-muted-foreground">{children}</div>}</header>;
}

export function AccountEmpty({ icon, title, children, action }: { icon: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return <section className={`${accountCard} grid min-h-52 content-center justify-items-center gap-2 text-center`}>
    <span className="text-accent" aria-hidden="true">{icon}</span>
    <h2 className="text-lg">{title}</h2>
    {children && <p className="text-label text-muted-foreground">{children}</p>}
    {action}
  </section>;
}

export function ShopLink() {
  return <Link href="/products" className={`${accountButton} mt-2`}>مشاهده محصولات</Link>;
}

export function AccountSkeleton({ shell = false, view = "overview" }: { shell?: boolean; view?: string }) {
  return <div role="status" aria-busy="true" className={shell ? "shell grid min-h-[65vh] gap-4 py-6 lg:grid-cols-[228px_minmax(0,1fr)]" : "grid min-h-[55vh] content-start gap-4"}>
    <span className="sr-only">در حال بارگذاری حساب کاربری</span>
    {shell && <div className={`${accountCard} hidden h-100 lg:block`} aria-hidden="true"><BrandMark className="w-12 text-accent" /></div>}
    <div className="grid min-w-0 content-start gap-4 motion-safe:animate-pulse" aria-hidden="true">
      <div className={`rounded-panel bg-surface ${view === "overview" ? "h-44" : "h-16"}`} />
      <div className={`grid gap-4 ${view === "overview" || view === "addresses" ? "md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" : ""}`}>
        <div className="h-52 rounded-panel bg-surface" /><div className="h-52 rounded-panel bg-surface" />
      </div>
    </div>
  </div>;
}
