"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, Package } from "lucide-react";
import { BrandMark, Wordmark } from "@/components/ui/brand";
import { useAuthSession } from "../auth/session-provider";
import { ActiveOrder, OrderList, OrdersUnavailable } from "../orders/account-views";
import { filterOrders } from "../orders/account-service";
import { ProfileSummary } from "../profile/views";
import { useAccountData } from "./data";
import { accountNavigation } from "./navigation";
import { AccountEmpty, AccountSkeleton, accountButton, accountCard, ShopLink } from "./ui";

export function AccountOverview() {
  const { auth } = useAuthSession();
  const { orders, ordersReady, orderError } = useAccountData();
  if (auth.status !== "authenticated") return null;
  const [latest] = filterOrders(orders, "active");

  return <div className="grid gap-4">
    <header className="relative isolate flex min-h-44 flex-col justify-center overflow-hidden rounded-panel border border-border bg-campaign p-[clamp(17px,3vw,40px)] text-campaign-foreground sm:min-h-49">
      <picture className="absolute inset-0 -z-20">
        <source media="(max-width: 639px)" srcSet="/images/brand/v2/alpine-mobile.avif" />
        <Image src="/images/brand/v2/alpine.webp" alt="" fill loading="eager" fetchPriority="high" sizes="(max-width: 639px) 95vw, (max-width: 1023px) 94vw, 1050px" className="object-cover object-[50%_43%]" />
      </picture>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_left,var(--campaign-base),transparent_140%)] sm:bg-[linear-gradient(to_left,var(--campaign-base)_4%,transparent_100%)]" />
      <BrandMark className="mb-2 w-14 text-campaign-accent" />
      <h1 className="max-w-[24ch] wrap-anywhere text-[clamp(1.4rem,3.3vw,2.4rem)] leading-snug">سلام، {auth.user.displayName}</h1>
      <p className="mt-1 text-label">به فضای شخصی کایا خوش اومدی.</p>
      <p className="absolute end-6 bottom-6 hidden text-caption text-campaign-accent sm:block">بیشتر از یک لباس، یک هویت.</p>
    </header>
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] xl:grid-rows-[auto_1fr_auto]">
      <div className="min-w-0 xl:col-start-2 xl:row-start-1"><ProfileSummary user={auth.user} /></div>
      <nav aria-label="دسترسی سریع حساب" className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:col-span-2 xl:row-start-3">
        {accountNavigation.slice(1, 5).map(({ href, label, icon: Icon }) => <Link key={href} href={href} prefetch={false} className="flex min-h-14 min-w-0 items-center gap-2 rounded-panel border border-border bg-surface px-2.5 text-label hover:border-control hover:bg-hover">
          <Icon className="shrink-0 text-accent" size={18} aria-hidden="true" />{label}
        </Link>)}
      </nav>
      <div className="grid min-w-0 gap-4 xl:col-start-1 xl:row-span-2 xl:row-start-1">
        {!ordersReady ? <AccountSkeleton view="orders" /> : orderError ? <OrdersUnavailable /> : <>
          {latest ? <ActiveOrder order={latest} /> : <AccountEmpty title="سفارش فعالی نداری." icon={<Package size={28} />} action={<Link href="/account/orders" className={accountButton}>تاریخچه سفارش‌ها</Link>} />}
          {orders.length ? <section className={accountCard}>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg">سفارش‌های اخیر</h2>
              <Link href="/account/orders" className="flex min-h-touch items-center gap-1 text-label text-accent hover:underline">مشاهده همه<ChevronLeft size={16} aria-hidden="true" /></Link>
            </div>
            <OrderList orders={orders.slice(0, 3)} recent />
          </section> : <AccountEmpty title="هنوز سفارشی ثبت نکردی." icon={<Package size={28} />} action={<ShopLink />}>طرح موردعلاقه‌ات رو پیدا کن و داستانت رو با کایا شروع کن.</AccountEmpty>}
        </>}
      </div>
      <aside className="relative isolate grid min-h-44 content-center justify-items-start gap-2 overflow-hidden rounded-panel border border-border bg-campaign p-5 text-campaign-foreground xl:col-start-2 xl:row-start-2">
        <Image src="/images/brand/v2/stitch.webp" alt="" fill sizes="(max-width: 1279px) 95vw, 350px" className="-z-20 object-cover opacity-35" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[url(/images/brand/v2/contours.svg)] bg-cover opacity-40" />
        <Wordmark className="mb-1 w-16 text-campaign-accent" />
        <h2 className="text-lg">از تازه‌های کایا باخبر شو.</h2>
        <p className="text-label">طرح‌های تازه را در فروشگاه کشف کن.</p>
        <Link href="/products" className="action mt-1 bg-campaign-button text-campaign-button-foreground hover:opacity-90">مشاهده محصولات<ArrowLeft size={16} aria-hidden="true" /></Link>
      </aside>
    </div>
  </div>;
}
