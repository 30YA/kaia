import { Package, Truck } from "lucide-react";
import { HelpCta, HelpHeader, HelpLinks, helpMetadata, helpPanel } from "@/features/help-center/presentation";
import { faqHref, freeShippingText } from "@/features/help-center/service";
import { provinces, shippingMethods } from "@/features/shipping/service";
import { formatPrice } from "@/lib/format";

const title = "ارسال و تحویل سفارش";
const description = "روش‌های ارسال، هزینهٔ نمونه و برآورد زمان تحویل در فروشگاه آزمایشی کایا.";
export const metadata = helpMetadata(title, description);

export default function ShippingPage() {
  return <>
    <HelpHeader title={title} description={description} />
    <div className="shell grid gap-6">
      <section className={helpPanel}>
        <h2 className="mb-3 flex items-center gap-2 text-xl"><Truck className="text-accent" aria-hidden="true" />روش‌های ارسال</h2>
        <p className="mb-4 leading-loose text-muted-foreground">هزینه و زمان تحویل در جدول زیر نمونه‌اند. روش‌های قابل انتخاب پس از تعیین استان و شهر در تکمیل سفارش مشخص می‌شوند.</p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-start text-label">
            <caption className="sr-only">مقایسهٔ روش‌های آزمایشی ارسال</caption>
            <thead className="bg-muted"><tr>{["روش", "هزینهٔ پایه", "زمان نمونه", "محدوده"].map((label) => <th key={label} scope="col" className="px-2 py-3 text-start sm:px-4">{label}</th>)}</tr></thead>
            <tbody>{shippingMethods.map((method) => <tr key={method.id} className="border-b border-border">
              <th scope="row" className="px-2 py-3 text-start sm:px-4">{method.title}</th>
              <td className="px-2 py-3 sm:px-4">{formatPrice(method.cost)}</td>
              <td className="px-2 py-3 sm:px-4">{method.eta}</td>
              <td className="px-2 py-3 sm:px-4">{method.tehranOnly ? method.description : "مقصدهای نمونه"}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <p className="mt-4 leading-loose text-muted-foreground">استان‌های نمونه شامل {provinces.map(({ title }) => title).join("، ")} هستند.</p>
        <p className="mt-2 leading-loose text-accent">{freeShippingText}</p>
      </section>
      <section className={helpPanel}>
        <h2 className="mb-3 flex items-center gap-2 text-xl"><Package className="text-accent" aria-hidden="true" />از ثبت تا تحویل</h2>
        <ol className="grid list-decimal gap-2 ps-6 leading-loose marker:text-accent">
          <li>مقصد و روش ارسال را در تکمیل سفارش انتخاب کن.</li>
          <li>پس از پرداخت آزمایشی موفق، رسید سفارش نمایش داده می‌شود.</li>
          <li>برای دیدن مراحل نمونهٔ آماده‌سازی، ارسال و تحویل، جزئیات سفارش را در حساب باز کن.</li>
        </ol>
      </section>
      <HelpLinks links={[{ href: faqHref({ category: "shipping" }), label: "سوالات ارسال" }, { href: "/account/orders", label: "پیگیری سفارش‌های من" }, { href: "/returns", label: "بازگشت و تعویض" }]} />
      <HelpCta />
    </div>
  </>;
}
