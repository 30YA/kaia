"use client";

import { CircleAlert } from "lucide-react";

export default function ProductError({ retry }: { retry: () => void }) {
  return (
    <section className="shell grid min-h-[55vh] content-center justify-items-center gap-4 py-section text-center">
      <CircleAlert className="text-accent" size={30} aria-hidden="true" />
      <h1 className="text-heading">مشکلی در نمایش محصول پیش آمد.</h1>
      <button type="button" className="action action-primary" onClick={retry}>تلاش دوباره</button>
    </section>
  );
}
