"use client";

import Link from "next/link";
import { BrandMark } from "@/components/ui/brand";

export function ErrorState({ retry }: { retry: () => void }) {
  return <section className="shell grid min-h-[min(34rem,75svh)] content-center justify-items-center gap-4 py-10 text-center">
    <BrandMark className="w-16 text-accent" />
    <h1 className="text-[clamp(1.7rem,4vw,3rem)] leading-tight">مشکلی در مسیر به وجود اومد.</h1>
    <p className="max-w-md leading-loose text-muted-foreground">نتونستیم این بخش رو نمایش بدیم. دوباره تلاش کن یا به فروشگاه برگرد.</p>
    <div className="flex flex-wrap justify-center gap-2">
      <button className="action action-primary" onClick={retry}>تلاش دوباره</button>
      <Link href="/" prefetch={false} className="action border-control hover:bg-hover">بازگشت به خانه</Link>
    </div>
  </section>;
}
