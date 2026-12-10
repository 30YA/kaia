"use client";

import { CircleAlert } from "lucide-react";

export default function EditorialError({ retry }: { retry: () => void }) {
  return (
    <section className="shell grid min-h-[55svh] content-center justify-items-start gap-4 py-12">
      <CircleAlert aria-hidden="true" className="text-accent" />
      <h1 className="text-heading">نمایش محتوا با مشکل روبه‌رو شد.</h1>
      <p className="text-muted-foreground">برای بارگذاری دوباره این صفحه، دکمهٔ زیر را بزن.</p>
      <button type="button" className="action action-primary" onClick={retry}>تلاش دوباره</button>
    </section>
  );
}
