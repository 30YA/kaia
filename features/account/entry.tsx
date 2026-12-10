"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowLeft, ChevronLeft, UserRound } from "lucide-react";
import { BrandMark } from "@/components/ui/brand";
import { formatDigits } from "@/lib/format";
import { LogoutAction } from "../auth/account-actions";
import { authForAccount } from "../auth/redirect";
import { useAuthSession } from "../auth/session-provider";
import { AuthSkeleton } from "../auth/shell";

export function AccountEntry() {
  const { auth } = useAuthSession();
  const router = useRouter();

  useEffect(() => {
    if (auth.status === "anonymous" || auth.status === "expired") router.replace(authForAccount);
  }, [auth.status, router]);

  if (auth.status !== "authenticated") return <div className="shell grid min-h-[55vh] content-center py-[26px]"><AuthSkeleton className="w-full max-w-[420px] justify-self-center" /></div>;

  return (
    <div className="shell pt-2 pb-section">
      <nav className="flex min-h-touch items-center gap-2 text-caption text-muted-foreground" aria-label="مسیر صفحه">
        <Link href="/" className="flex min-h-touch items-center hover:text-accent">خانه</Link><ChevronLeft size={14} aria-hidden="true" /><span aria-current="page">حساب کاربری</span>
      </nav>
      <header className="relative isolate overflow-hidden rounded-panel bg-campaign text-campaign-foreground after:pointer-events-none after:absolute after:inset-0 after:bg-[linear-gradient(to_left,var(--campaign-base),transparent)]">
        <Image src="/images/brand/v2/alpine.webp" alt="" fill sizes="(max-width: 1440px) 95vw, 1340px" className="object-[50%_43%] opacity-[.63]" />
        <div className="relative z-1 grid justify-items-start gap-[5px] p-[clamp(17px,3vw,34px)]">
          <BrandMark className="w-12 text-campaign-accent" />
          <h1 className="text-[clamp(1.45rem,3.5vw,2.65rem)] leading-[1.3]">به فضای شخصی کایا خوش اومدی.</h1>
          <p>حساب آزمایشی کایا</p>
        </div>
      </header>
      <section className="mt-[clamp(15px,3vw,32px)] grid max-w-[600px] gap-3.5 rounded-panel border border-border bg-surface p-[clamp(14px,2.1vw,27px)] lg:mx-auto" aria-labelledby="account-details">
        <div className="flex items-center gap-[9px]">
          <span className="grid size-touch shrink-0 place-items-center rounded-full border border-control text-accent"><UserRound size={23} aria-hidden="true" /></span>
          <h2 id="account-details">{auth.user.displayName}</h2>
        </div>
        <dl className="grid gap-2 [&>div]:flex [&>div]:flex-wrap [&>div]:justify-between [&>div]:gap-x-2 [&>div]:gap-y-px [&>div]:text-label [&_dt]:text-muted-foreground">
          <div><dt>شماره نمونه</dt><dd><bdi dir="ltr">{formatDigits(auth.user.maskedPhone)}</bdi></dd></div>
          <div><dt>وضعیت حساب</dt><dd>نشست آزمایشی فعال</dd></div>
        </dl>
        <p className="text-label text-muted-foreground">امکانات کامل حساب کاربری در مرحله بعدی توسعه پیدا می‌کنند.</p>
        <div className="flex flex-wrap gap-[7px] [&>.action]:whitespace-normal">
          <Link href="/products" className="action action-primary">مشاهده محصولات<ArrowLeft size={17} aria-hidden="true" /></Link>
          <LogoutAction className="action border-control hover:bg-hover" />
        </div>
      </section>
    </div>
  );
}
