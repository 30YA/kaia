"use client";

import Link from "next/link";

export default function AuthError({ retry }: { retry: () => void }) {
  return (
    <section className="grid min-w-0 content-start gap-4">
      <h1 className="text-[clamp(1.55rem,3.8vw,2.5rem)] leading-[1.28]">مشکلی در فرایند ورود به وجود آمده است.</h1>
      <button type="button" className="action action-primary" onClick={retry}>تلاش دوباره</button>
      <Link href="/" className="inline-flex min-h-touch items-center text-label text-accent underline underline-offset-4">بازگشت به فروشگاه</Link>
    </section>
  );
}
