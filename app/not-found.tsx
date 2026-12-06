import { ArrowLink } from "@/components/ui/primitives";

export default function NotFound() {
  return <section className="shell py-20"><h1 className="text-[length:var(--text-page)]">این صفحه پیدا نشد</h1><p>برای دیدن مجموعه‌های کایا به صفحه اصلی برگرد.</p><ArrowLink href="/" className="action action-primary mt-6">صفحه اصلی</ArrowLink></section>;
}
