import Link from "next/link";
import { ArrowLeft, CircleHelp, Headphones, MessageSquare } from "lucide-react";
import { EditorialBreadcrumb } from "@/components/editorial/presentation";
import { BrandMark } from "@/components/ui/brand";
import { contactConfig } from "@/config/contact";
import { ContactForm } from "@/features/contact/form";
import { FeaturedFaq } from "@/features/help-center/faq";
import { HelpHero, HelpLinks, helpMetadata, helpPanel } from "@/features/help-center/presentation";

const title = "ارتباط با ما";
const description = "سوالی درباره محصولات، سفارش یا تجربه خریدت داری؟ از همین‌جا با کایا در ارتباط باش.";
export const metadata = helpMetadata(title, description);

export default function ContactPage() {
  const { phone, email, hours, address, social } = contactConfig;
  return <>
    <HelpHero title="کنارتم، در هر مسیر." description={description} />
    <EditorialBreadcrumb current={title} />
    <div className="shell grid gap-8 pt-3 md:gap-12">
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,0.6fr)_minmax(0,1fr)] lg:gap-6">
        <section className={helpPanel}>
          <h2 className="text-xl md:text-2xl">راه‌های ارتباط با کایا</h2>
          <p className="my-3 leading-loose text-muted-foreground">پاسخ سوال‌های خریدت رو پیدا کن یا در حساب آزمایشی گفتگویی ثبت کن.</p>
          <ul className="divide-y divide-border border-y border-border">
            {[
              { href: "/support", label: "مرکز پشتیبانی", Icon: Headphones },
              { href: "/faq", label: "سوالات متداول", Icon: CircleHelp },
              { href: "/account/support", label: "درخواست‌های پشتیبانی من", Icon: MessageSquare },
            ].map(({ href, label, Icon }) => <li key={href}>
              <Link href={href} className="flex min-h-14 items-center gap-3 py-2 text-label hover:text-accent">
                <Icon size={20} className="shrink-0 text-accent" aria-hidden="true" />{label}<ArrowLeft size={16} className="ms-auto shrink-0" aria-hidden="true" />
              </Link>
            </li>)}
            {phone && <li className="py-2"><a href={`tel:${phone}`} dir="ltr">{phone}</a></li>}
            {email && <li className="py-2"><a href={`mailto:${email}`} dir="ltr">{email}</a></li>}
            {hours && <li className="py-2">{hours}</li>}
            {address && <li className="py-2">{address}</li>}
            {social?.map(({ href, label }) => <li key={href} className="py-2"><a href={href}>{label}</a></li>)}
          </ul>
        </section>
        <section className={helpPanel}><ContactForm /></section>
      </div>
      <section className="grid gap-3">
        <h2 className="text-xl md:text-2xl">دسترسی سریع</h2>
        <HelpLinks links={[
          { href: "/account/orders", label: "پیگیری سفارش" }, { href: "/size-guide", label: "راهنمای سایزبندی" }, { href: "/returns", label: "بازگشت و تعویض" },
        ]} />
      </section>
      <FeaturedFaq limit={3} />
      <div className="grid justify-items-center gap-3 border-t border-border pt-7 text-center text-muted-foreground">
        <BrandMark className="w-12 text-accent" /><p>از انتخاب اولین لباس تا پیگیری خرید، کنارتم.</p>
      </div>
    </div>
  </>;
}
