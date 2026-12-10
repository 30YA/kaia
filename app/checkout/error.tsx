"use client";

import Link from "next/link";
import { CircleAlert } from "lucide-react";

export default function CheckoutError({ retry }: { retry: () => void }) {
  return (
    <section className="shell grid min-h-[55vh] content-center justify-items-center gap-4 py-10 text-center">
      <CircleAlert aria-hidden="true" className="text-accent" size={32} />
      <h1 className="text-heading">مشکلی در نمایش تکمیل سفارش پیش آمد.</h1>
      <button className="action action-primary" type="button" onClick={retry}>تلاش دوباره</button>
      <Link href="/cart" className="action border-control hover:bg-hover">بازگشت به سبد خرید</Link>
    </section>
  );
}
