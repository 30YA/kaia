"use client";

import Link from "next/link";
import { ChevronLeft, MapPin, Settings, UserRound } from "lucide-react";
import { useId, useState } from "react";
import { formatDigits } from "@/lib/format";
import { AccountTitle, accountButton, accountCard, accountField } from "../account/ui";
import type { AuthUser } from "../auth/model";
import { useAuthSession } from "../auth/session-provider";

export function ProfileIdentity({ user }: { user: AuthUser }) {
  return <div className="flex min-w-0 items-center gap-3">
    <span className="grid size-13 shrink-0 place-items-center rounded-full border border-control bg-muted text-accent"><UserRound size={25} aria-hidden="true" /></span>
    <div className="grid min-w-0 justify-items-start gap-0.5">
      <strong className="wrap-anywhere">{user.displayName}</strong>
      <bdi dir="ltr" className="text-caption text-muted-foreground">{formatDigits(user.maskedPhone)}</bdi>
      <span className="text-caption text-accent">حساب آزمایشی</span>
    </div>
  </div>;
}

export function ProfileSummary({ user }: { user: AuthUser }) {
  return <section className={`${accountCard} grid gap-3`} aria-label="خلاصه حساب">
    <ProfileIdentity user={user} />
    <Link href="/account/profile" className={accountButton}>ویرایش اطلاعات</Link>
    <div className="hidden divide-y divide-border border-t border-border lg:grid">
      {([{ href: "/account/addresses", label: "آدرس‌های ارسال", icon: MapPin }, { href: "/account/settings", label: "تنظیمات حساب", icon: Settings }]).map(({ href, label, icon: Icon }) =>
        <Link key={href} href={href} className="flex min-h-touch items-center gap-2 text-label hover:text-accent"><Icon size={16} aria-hidden="true" />{label}<ChevronLeft className="ms-auto" size={15} aria-hidden="true" /></Link>)}
    </div>
  </section>;
}

export function ProfileView() {
  const { auth, updateDisplayName } = useAuthSession();
  const feedbackId = useId();
  const [name, setName] = useState(auth.status === "authenticated" ? auth.user.displayName : "");
  const [notice, setNotice] = useState<"saved" | "error">();
  if (auth.status !== "authenticated") return null;
  return <>
    <AccountTitle title="اطلاعات حساب">نام نمایشی حساب آزمایشی را ویرایش کن.</AccountTitle>
    <div className={`${accountCard} grid max-w-2xl gap-5`}>
      <ProfileIdentity user={auth.user} />
      <dl className="grid gap-2 border-y border-border py-3 text-label [&>div]:flex [&>div]:flex-wrap [&>div]:justify-between [&>div]:gap-1 [&_dt]:text-muted-foreground">
        <div><dt>شناسه حساب</dt><dd><bdi>{auth.user.id}</bdi></dd></div>
        <div><dt>شماره نمونهٔ تأییدشده</dt><dd><bdi dir="ltr">{formatDigits(auth.user.maskedPhone)}</bdi></dd></div>
      </dl>
      <form className="grid gap-3" autoComplete="off" method="post" onSubmit={(event) => {
        event.preventDefault();
        setNotice(updateDisplayName(name) ? "saved" : "error");
      }}>
        <label className="grid gap-1 text-label">نام نمایشی
          <input name="displayName" className={accountField} required maxLength={48} value={name} aria-invalid={notice === "error"}
            aria-describedby={feedbackId} onChange={(event) => { setName(event.target.value); setNotice(undefined); }} />
        </label>
        <p id={feedbackId} role="status" className={notice === "error" ? "text-label text-error" : "text-label text-muted-foreground"}>
          {notice === "error" ? "نام مستعار باید ۲ تا ۴۸ نویسه و شامل حرف، فاصله یا خط تیره باشد." : notice === "saved" ? "نام نمایشی ذخیره شد." : "یک نام مستعار انتخاب کن. نام فقط در حافظهٔ این نشست می‌ماند."}
        </p>
        <button className="action action-primary justify-self-start">ذخیره تغییرها</button>
      </form>
    </div>
  </>;
}
