import Link from "next/link";
import { catalogHref, catalogPath } from "@/features/products/catalog/query";
import { homeSection } from "@/config/site";
import { BrandMark, Logo } from "@/components/ui/brand";
import { formatNumber } from "@/lib/format";

const footerLinks = "flex flex-col items-start gap-1 text-label text-footer-copy [&>h2]:mb-1 [&>h2]:text-base [&>h2]:text-paper [&>:is(a,button)]:min-h-[30px] [&>:is(a,button)]:text-start [&>:is(a,button):hover]:text-paper [&>:is(a,button):hover]:underline max-wide:[&>:is(a,button)]:flex max-wide:[&>:is(a,button)]:min-h-touch max-wide:[&>:is(a,button)]:items-center";

export function Footer() {
  return (
    <footer className="relative isolate mt-section overflow-hidden border-t border-footer-line bg-footer text-paper [&_:focus-visible]:outline-paper">
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 end-0 -z-10 w-[min(74%,640px)] bg-[url(/images/brand/v2/contours.svg)] bg-size-[100%_auto] bg-right-bottom bg-no-repeat opacity-20" />
      <div className="shell grid grid-cols-2 gap-x-3.5 gap-y-5 pt-[30px] pb-8 wide:grid-cols-3 lg:grid-cols-[1.5fr_repeat(4,minmax(0,1fr))] wide:gap-8 wide:pt-10">
        <div>
          <div className="flex flex-wrap items-center gap-x-3"><Logo /><BrandMark className="hidden w-12 text-campaign-accent wide:block" /></div>
          <p className="my-2 max-w-[25ch] text-label text-footer-copy">بیشتر از یک لباس، یک هویت.</p>

        </div>
        <div className={footerLinks}>
          <h2>فروشگاه</h2>
          <Link href={catalogPath}>همه محصولات</Link>
          <Link href={catalogHref({ sort: "newest" })} prefetch={false}>تازه‌ها</Link>
          <Link href={catalogHref({ category: ["tees"] })} prefetch={false}>تیشرت‌ها</Link>
          <Link href={catalogHref({ category: ["hoodies"] })} prefetch={false}>هودی‌ها</Link>
          <Link href="/collections" prefetch={false}>مجموعه‌ها</Link>
          <a href={homeSection("newsletter-title")}>خبرنامه</a>
        </div>
        <div className={footerLinks}>
          <h2>راهنمای خرید</h2>
          <Link href="/size-guide">راهنمای سایزبندی</Link>
          <Link href="/shipping">ارسال و تحویل</Link>
          <Link href="/returns">بازگشت و تعویض</Link>
          <Link href="/faq">سوالات متداول</Link>
        </div>
        <div className={footerLinks}>
          <h2>درباره کایا</h2>
          <Link href="/about" prefetch={false}>داستان ما</Link>
          <Link href="/about#craftsmanship" prefetch={false}>پارچه و طراحی</Link>
          <Link href="/journal" prefetch={false}>مجله کایا</Link>
        </div>
        <div className={footerLinks}>
          <h2>پشتیبانی</h2>
          <Link href="/support">مرکز پشتیبانی</Link>
          <Link href="/contact">ارتباط با ما</Link>
          <Link href="/account/orders">پیگیری سفارش</Link>
        </div>
      </div>
      <div className="shell flex flex-wrap items-center justify-between gap-1 border-t border-footer-line pt-3 pb-[max(16px,env(safe-area-inset-bottom))] text-caption text-footer-copy wide:gap-3 wide:text-label">
        <p>© {formatNumber(2026)} کایا. همه حقوق محفوظ است.</p>
        <div className="flex flex-wrap gap-x-4 [&>a]:inline-flex [&>a]:min-h-touch [&>a]:items-center [&>a:hover]:underline">
          <Link href="/terms">شرایط استفاده</Link>
          <Link href="/privacy">حریم خصوصی</Link>
        </div>
      </div>
    </footer>
  );
}
