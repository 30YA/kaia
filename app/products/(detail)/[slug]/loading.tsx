import { detailCards, detailColumns } from "@/features/products/detail/product-detail-layout";

const placeholder = "rounded-lg bg-muted";

export default function ProductLoading() {
  return (
    <div role="status" className="shell pb-section">
      <span className="sr-only">در حال بارگذاری محصول…</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="flex h-12 items-center lg:mb-5 lg:h-[108px]"><div className={`${placeholder} h-5 w-56`} /></div>
        <div className={detailColumns}>
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_clamp(64px,7vw,100px)]">
            <div className={`${placeholder} aspect-square sm:aspect-[1.16] lg:aspect-[1.21]`} />
            <div className="hidden content-start gap-2.5 lg:grid">
              {[1, 2, 3, 4].map((item) => <div key={item} className={`${placeholder} aspect-square`} />)}
            </div>
          </div>
          <div className="grid gap-4">
            <div className={`${placeholder} h-9 w-3/5`} />
            <div className={`${placeholder} h-5 w-full`} />
            <div className={`${placeholder} h-7 w-2/5`} />
            {[1, 2].map((row) => <div key={row} className="flex gap-2">{[1, 2, 3, 4].map((column) => <div key={column} className={`${placeholder} size-touch`} />)}</div>)}
            <div className={`${placeholder} h-12`} />
            <div className={`${placeholder} h-12`} />
            <div className={`${placeholder} h-48`} />
          </div>
        </div>
        <div className={`${placeholder} mt-10 mb-5 h-7 w-40`} />
        <div className={detailCards}>{[1, 2, 3, 4].map((item) => <div key={item} className={`${placeholder} aspect-4/5`} />)}</div>
      </div>
    </div>
  );
}
