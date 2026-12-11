"use client";

import Link from "next/link";
import { Bell, Headphones, Package } from "lucide-react";
import { useRef, useState } from "react";
import { formatDate, formatNumber } from "@/lib/format";
import { useAccountData } from "../account/data";
import { AccountEmpty, AccountSkeleton, AccountTitle, accountButton, accountCard } from "../account/ui";
import { LogoutAction } from "../auth/account-actions";
import { useAuthSession } from "../auth/session-provider";
import { OrdersUnavailable } from "../orders/account-views";
import { ThemePreferences } from "../theme/theme-toggle";
import { ticketHref } from "../support/model";
import { getUnreadCount } from "./service";

export function NotificationsView() {
  const { notifications, markRead, notificationError, ordersReady, orderError, preferences } = useAccountData();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const filter = useRef<HTMLButtonElement>(null);
  if (!ordersReady) return <AccountSkeleton view="notifications" />;
  const unread = getUnreadCount(notifications);
  const visible = unreadOnly ? notifications.filter(({ readAt }) => readAt === undefined) : notifications;
  return <>
    <AccountTitle title="اطلاع‌رسانی‌ها"><span role="status">{formatNumber(unread)} خوانده‌نشده</span></AccountTitle>
    <div className="mb-4 flex flex-wrap gap-2">
      <button className={`action ${unreadOnly ? "border-control hover:bg-hover" : "action-primary"}`} aria-pressed={!unreadOnly} onClick={() => setUnreadOnly(false)}>همه</button>
      <button ref={filter} className={`action ${unreadOnly ? "action-primary" : "border-control hover:bg-hover"}`} aria-pressed={unreadOnly} onClick={() => setUnreadOnly(true)}>خوانده‌نشده‌ها</button>
      <button className={accountButton} aria-disabled={!unread} onClick={() => { if (unread) markRead(notifications); }}>خواندن همه</button>
    </div>
    {notificationError && <p role="alert" className="mb-3 text-label text-error">ذخیره وضعیت اعلان‌ها در مرورگر ممکن نشد.</p>}
    {orderError && preferences.orders && <div className="mb-3"><OrdersUnavailable /></div>}
    {visible.length ? <ul className="grid gap-2">{visible.map((row) => {
      const Icon = row.type === "orders" ? Package : row.type === "support" ? Headphones : Bell;
      return <li key={row.id} className={`${accountCard} grid gap-2 ${row.readAt === undefined ? "border-s-accent bg-muted" : ""}`}>
        <div className="flex flex-wrap items-center gap-2">
          <Icon className="text-accent" size={18} aria-hidden="true" />
          <h2 className="text-label">{row.title}</h2>
          <span className="text-caption text-muted-foreground">{row.readAt === undefined ? "خوانده‌نشده" : "خوانده‌شده"}</span>
        </div>
        <p className="text-label text-muted-foreground">{row.description} · {formatDate(row.createdAt, true)}</p>
        <div className="flex flex-wrap gap-2">
          {row.relatedOrderId && <Link href={`/account/orders/${row.relatedOrderId}`} className={accountButton} onClick={() => markRead([row])}>مشاهده سفارش مرتبط</Link>}
          {row.relatedTicketId && <Link href={ticketHref(row.relatedTicketId)} className={accountButton} onClick={() => markRead([row])}>مشاهده درخواست مرتبط</Link>}
          {row.readAt === undefined && <button className={accountButton} onClick={() => {
            markRead([row]);
            filter.current?.focus({ preventScroll: true });
          }}>علامت‌گذاری به‌عنوان خوانده‌شده</button>}
        </div>
      </li>;
    })}</ul> : <AccountEmpty title="در حال حاضر اطلاع‌رسانی جدیدی نداری." icon={<Bell size={28} />}>
      {unreadOnly ? "همهٔ اعلان‌های نمایان خوانده شده‌اند." : "اعلان‌های آزمایشی بر اساس تنظیمات حساب اینجا نمایش داده می‌شوند."}
    </AccountEmpty>}
  </>;
}

export function AccountSettings() {
  const { auth } = useAuthSession();
  const { preferences, setPreference, notificationError } = useAccountData();
  return <>
    <AccountTitle title="تنظیمات حساب">نمایش فروشگاه، اعلان‌ها و نشست آزمایشی را مدیریت کن.</AccountTitle>
    <div className="grid max-w-3xl gap-3">
      <section className={`${accountCard} grid gap-3`}><h2>ظاهر فروشگاه</h2><ThemePreferences /></section>
      <section className={`${accountCard} grid gap-2`}><h2>ترجیحات اطلاع‌رسانی</h2>
        {([["orders", "اعلان‌های سفارش در سایت"], ["brand", "تازه‌های کایا در سایت"], ["support", "اعلان‌های پشتیبانی در سایت"]] as const).map(([key, title]) =>
          <label key={key} className="flex min-h-touch items-center gap-2 text-label">
            <input type="checkbox" className="size-5 accent-accent" checked={preferences[key]} onChange={(event) => setPreference(key, event.target.checked)} />{title}
          </label>)}
        {notificationError && <p className="text-label text-error" role="alert">ذخیره ترجیحات ممکن نشد.</p>}
      </section>
      <section className={`${accountCard} grid justify-items-start gap-3`}><h2>نشست آزمایشی</h2>
        {auth.status === "authenticated" && <p className="text-label text-muted-foreground">نشست فعال تا {formatDate(auth.session.expiresAt, true)}</p>}
        <LogoutAction className={accountButton} />
      </section>
      <section className={`${accountCard} grid gap-2`}><h2>حریم خصوصی</h2>
        <p className="text-label text-muted-foreground">فقط اطلاعات ساختگی وارد کن. نام نمایشی، آدرس‌های ویرایش‌شده و نظرات آزمایشی در حافظهٔ نشست هستند. سبد، علاقه‌مندی‌ها و تم برای همین مرورگر حفظ می‌شوند.</p>
      </section>
    </div>
  </>;
}
