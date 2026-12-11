import Link from "next/link";
import { ArrowLeft, CreditCard, Package, RotateCcw, Shirt, Truck, UserRound } from "lucide-react";
import { EditorialBreadcrumb } from "@/components/editorial/presentation";
import { FaqSearch, FeaturedFaq } from "@/features/help-center/faq";
import { HelpCta, HelpHero, HelpLinks, helpMetadata } from "@/features/help-center/presentation";
import { faqHref, helpCategories } from "@/features/help-center/service";

const title = "مرکز پشتیبانی و راهنمای خرید";
const description = "پاسخ سوال‌هات رو پیدا کن یا درخواست پشتیبانی ثبت کن.";
export const metadata = helpMetadata(title, description);
const icons = { orders: Package, products: Shirt, shipping: Truck, returns: RotateCcw, account: UserRound, payment: CreditCard };

export default function SupportPage() {
  return <>
    <HelpHero title="چطور می‌تونیم کمکت کنیم؟" description={description} image="/images/brand/ridge.webp">
      <div className="mt-4"><FaqSearch hero /></div>
    </HelpHero>
    <EditorialBreadcrumb current="مرکز پشتیبانی" />
    <div className="shell grid gap-8 pt-3 md:gap-12">
      <section className="grid gap-3">
        <h2 className="text-xl md:text-2xl">موضوع راهنما</h2>
        <ul className="grid gap-3 min-[410px]:grid-cols-2 lg:grid-cols-3">
          {helpCategories.map(({ id, title, description }) => {
            const Icon = icons[id];
            return <li key={id}>
              <Link href={faqHref({ category: id })} className="group grid h-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 rounded-panel border border-border bg-surface p-4 hover:border-accent md:p-6">
                <Icon size={22} className="col-span-2 text-accent" aria-hidden="true" />
                <h3 className="group-hover:text-accent">{title}</h3>
                <ArrowLeft size={17} className="text-accent" aria-hidden="true" />
                <p className="col-span-2 text-label text-muted-foreground">{description}</p>
              </Link>
            </li>;
          })}
        </ul>
      </section>
      <section className="grid gap-3">
        <h2 className="text-xl md:text-2xl">دسترسی سریع</h2>
        <HelpLinks links={[
          { href: faqHref({}, "track-order"), label: "پیگیری سفارش" }, { href: "/account/orders", label: "مشاهدهٔ سفارش‌های من" },
          { href: "/size-guide", label: "راهنمای سایزبندی" }, { href: "/returns", label: "شرایط بازگشت کالا" },
          { href: "/account/support/new", label: "ثبت درخواست پشتیبانی" }, { href: "/contact", label: "ارتباط با ما" },
        ]} />
        <p className="text-label leading-loose text-muted-foreground">برای مشاهدهٔ سفارش‌های ثبت‌شده وارد حساب آزمایشی‌ات شو. اگر به‌صورت مهمان خرید کرده‌ای، برای راهنمایی از فرم ارتباط با ما استفاده کن.</p>
      </section>
      <FeaturedFaq />
      <HelpCta />
    </div>
  </>;
}
