import Link from "next/link";
import { catalogHref, catalogPath } from "@/features/products/catalog/query";
import { ArrowLeft, Camera, Mail, Send } from "lucide-react";
import { homeSection } from "@/config/site";
import { Logo } from "@/components/ui/primitives";
import { PanelTrigger } from "@/features/products/panel-trigger";
import { formatNumber } from "@/lib/format";

const footerLinks = "flex flex-col items-start gap-1 text-label text-footer-copy [&>h2]:mb-1 [&>h2]:text-base [&>h2]:text-paper [&>:is(a,button)]:min-h-[30px] [&>:is(a,button)]:text-start [&>:is(a,button):hover]:text-paper [&>:is(a,button):hover]:underline max-wide:[&>:is(a,button)]:flex max-wide:[&>:is(a,button)]:min-h-touch max-wide:[&>:is(a,button)]:items-center";

export function Footer() {
  return (
    <footer className="bg-footer text-paper [&_:focus-visible]:outline-paper">
      <div className="shell grid grid-cols-2 gap-x-3.5 gap-y-5 pt-[30px] pb-8 wide:grid-cols-[1.5fr_repeat(3,minmax(0,1fr))] wide:gap-8 wide:pt-10">
        <div>
          <Logo />
          <p className="my-2 text-label text-footer-copy">تیشرت‌ها و هودی‌هایی با طراحی اختصاصی.<br />هنر برای پوشیدن، هر روز.</p>
          <div className="flex gap-1 [&>button:hover]:bg-footer-line">
            <PanelTrigger label="اینستاگرام کایا" icon view={{ kind: "help", topic: "social" }}><Camera size={19} aria-hidden="true" /></PanelTrigger>
            <PanelTrigger label="تلگرام کایا" icon view={{ kind: "help", topic: "social" }}><Send size={18} aria-hidden="true" /></PanelTrigger>
            <PanelTrigger label="ارتباط با کایا" icon view={{ kind: "help", topic: "contact" }}><Mail size={19} aria-hidden="true" /></PanelTrigger>
          </div>
        </div>
        <div className={footerLinks}>
          <h2>فروشگاه</h2>
          <Link href={catalogPath}>همه محصولات</Link>
          <Link href={catalogHref({ sort: "newest" })} prefetch={false}>تازه‌ها</Link>
          <Link href={catalogHref({ category: ["tees"] })} prefetch={false}>تیشرت‌ها</Link>
          <Link href={catalogHref({ category: ["hoodies"] })} prefetch={false}>هودی‌ها</Link>
          <a href={homeSection("collections")}>مجموعه‌ها</a>
        </div>
        <div className={footerLinks}>
          <h2>راهنمای خرید</h2>
          <PanelTrigger label="راهنمای سایز" view={{ kind: "help", topic: "size" }} />
          <PanelTrigger label="ارسال و بازگشت کالا" view={{ kind: "help", topic: "shipping" }} />
          <PanelTrigger label="سوالات متداول" view={{ kind: "help", topic: "faq" }} />
        </div>
        <div className={footerLinks}>
          <h2>درباره کایا</h2>
          <a href={homeSection("about")}>داستان ما</a><a href={homeSection("values")}>پارچه و طراحی</a>
          <PanelTrigger label="ارتباط با ما" view={{ kind: "help", topic: "contact" }} className="inline-flex items-center gap-2">ارتباط با ما <ArrowLeft size={16} aria-hidden="true" /></PanelTrigger>
        </div>
      </div>
      <div className="shell flex flex-wrap items-center justify-between gap-1 border-t border-footer-line pt-3 pb-[max(16px,env(safe-area-inset-bottom))] text-caption text-footer-copy wide:gap-3 wide:text-label [&>button]:min-h-[30px] [&>button:hover]:text-paper [&>button:hover]:underline">
        <p>© {formatNumber(2026)} کایا. همه حقوق محفوظ است.</p>
        <PanelTrigger label="قوانین و حریم خصوصی" view={{ kind: "help", topic: "policy" }} />
      </div>
    </footer>
  );
}
