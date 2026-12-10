"use client";

import { CircleAlert } from "lucide-react";

export default function CartError({ retry }: { retry: () => void }) {
  return (
    <section className="shell grid min-h-[55vh] content-center justify-items-center gap-4 py-10 text-center">
      <CircleAlert aria-hidden="true" className="text-accent" size={30} />
      <h1 className="text-heading">مشکلی در نمایش سبد خرید به وجود آمده است.</h1>
      <button className="action action-primary" type="button" onClick={retry}>تلاش دوباره</button>
    </section>
  );
}
