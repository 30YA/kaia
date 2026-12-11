import Link from "next/link";
import Image from "next/image";
import { BrandMark } from "@/components/ui/brand";
import { formatNumber } from "@/lib/format";

export default function NotFound() {
  return <section className="relative isolate grid min-h-[min(32rem,75svh)] content-center overflow-clip bg-campaign py-10 text-campaign-foreground [--ring:var(--paper)] md:min-h-[min(42rem,75svh)]">
    <Image src="/images/brand/v2/trail.webp" alt="" fill sizes="100vw" fetchPriority="high" loading="eager" className="-z-20 object-cover object-[36%_center]" />
    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_left,rgb(14_14_14/.94),rgb(14_14_14/.72)_55%,rgb(14_14_14/.32))]" />
    <div className="shell grid justify-items-start gap-3">
      <BrandMark className="w-12 text-campaign-accent md:w-16" />
      <p className="text-[clamp(4rem,11vw,9rem)] leading-none font-bold text-campaign-accent">{formatNumber(404)}</p>
      <h1 className="text-[clamp(1.65rem,4vw,3.8rem)] leading-tight">انگار از مسیر خارج شدی.</h1>
      <p className="max-w-md leading-loose text-footer-copy">صفحه‌ای که دنبالش بودی پیدا نشد، اما هنوز می‌تونی مسیرت رو با کایا ادامه بدی.</p>
      <div className="flex flex-wrap gap-2">
        <Link href="/" className="action bg-campaign-button text-campaign-button-foreground hover:bg-image-accent">بازگشت به خانه</Link>
        <Link href="/products" className="action border-footer-copy hover:bg-campaign">مشاهده محصولات</Link>
      </div>
      <Link href="/support" className="inline-flex min-h-touch items-center text-label text-campaign-accent underline underline-offset-4">مرکز پشتیبانی</Link>
    </div>
  </section>;
}
