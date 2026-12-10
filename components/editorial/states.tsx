import { ArrowLink } from "@/components/ui/primitives";

export function EditorialNotFound({ title, href, label }: { title: string; href: string; label: string }) {
  return (
    <section className="shell grid min-h-[55svh] content-center justify-items-start gap-5 py-12">
      <h1 className="text-[clamp(1.75rem,4vw,3rem)]">{title}</h1>
      <ArrowLink className="action action-primary" href={href}>{label}</ArrowLink>
    </section>
  );
}

export function EditorialLoading({ layout }: { layout: "brand" | "collections" | "collection" | "journal" | "article" }) {
  const magazine = layout === "journal" || layout === "article";
  return (
    <div role="status" className={`space-y-6 pb-12 motion-safe:animate-pulse ${magazine ? "pt-8" : ""}`}>
      <span className="sr-only">در حال بارگذاری محتوا…</span>
      {magazine && <div className="shell" aria-hidden="true"><div className={`h-12 w-2/3 rounded-panel bg-muted ${layout === "article" ? "mx-auto" : ""}`} /></div>}
      <div aria-hidden="true" className={magazine ? "shell" : ""}>
        <div className={`rounded-panel bg-muted ${layout === "brand" ? "h-[55svh] md:h-[69svh]" : layout === "article" ? "aspect-4/3 md:aspect-12/5" : "h-[min(21rem,45svh)]"}`} />
      </div>
      <div className="shell space-y-5" aria-hidden="true">
        <div className={`h-6 w-1/3 rounded-panel bg-muted ${layout === "article" ? "mx-auto" : ""}`} />
        {layout === "article" ? (
          <div className="mx-auto max-w-[700px] space-y-3">
            {[0, 1, 2, 3].map((line) => <div key={line} className="h-4 rounded-panel bg-muted last:w-3/5" />)}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1].map((card) => <div key={card} className="aspect-3/2 rounded-panel bg-muted" />)}
          </div>
        )}
      </div>
    </div>
  );
}
