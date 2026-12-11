"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Ban, Check, ChevronLeft, CircleAlert, ClipboardCheck, Package, PackageCheck, ShoppingBag, Truck } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { formatDate, formatNumber, formatPrice } from "@/lib/format";
import { useAccountData } from "../account/data";
import { AccountEmpty, AccountSkeleton, AccountTitle, accountButton, accountCard, ShopLink } from "../account/ui";
import { useAuthSession } from "../auth/session-provider";
import { useCart, useCartHydrated } from "../cart/store";
import { mockPaymentMethod } from "../payments/model";
import { ItemPreview } from "./item-preview";
import { filterOrders, getOrderByIdForUser, orderEvents, orderFilters, orderLabels, paymentLabels, trackingTimeline, type OrderFilter } from "./account-service";
import { planReorder } from "./buy-again";
import type { MockOrder, OrderStatus } from "./model";

const tones: Record<OrderStatus, string> = {
  pending: "text-warning", confirmed: "text-accent", processing: "text-accent", readyToShip: "text-accent",
  shipped: "text-accent", delivered: "text-success", cancelled: "text-error",
};
const stageIcons = { pending: ClipboardCheck, confirmed: ClipboardCheck, processing: Package, readyToShip: PackageCheck, shipped: Truck, delivered: Check, cancelled: Ban };
const trackLabels = { ...orderLabels, confirmed: "ثبت سفارش", processing: "آماده‌سازی", shipped: "ارسال", delivered: "تحویل" };

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-muted px-2.5 py-1 text-caption ${tones[status]}`}>
    <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />{orderLabels[status]}
  </span>;
}

export function TrackingTimeline({ order, compact = false }: { order: MockOrder; compact?: boolean }) {
  const timeline = trackingTimeline(order);
  return <ol aria-label="مراحل سفارش" className={`grid ${compact ? "grid-flow-col auto-cols-fr gap-0.5" : "gap-3 sm:grid-flow-col sm:auto-cols-fr sm:gap-1"}`}>
    {timeline.map(({ status, state, at }, index) => {
      const Icon = state === "completed" ? Check : stageIcons[status];
      const time = at !== undefined && <time className="text-caption text-muted-foreground" dateTime={new Date(at).toISOString()}>{formatDate(at, true)}</time>;
      return <li key={status} aria-current={state === "current" ? "step" : undefined}
        className={`relative min-w-0 ${compact ? "grid justify-items-center gap-1 text-center" : "grid grid-cols-[36px_minmax(0,1fr)] items-start gap-2 sm:grid-cols-none sm:justify-items-center sm:text-center"} ${state === "future" ? "text-muted-foreground" : status === "cancelled" ? "text-error" : "text-accent"}`}>
        {index > 0 && <span aria-hidden="true" className={`absolute top-[17px] start-[-50%] h-px w-full bg-border ${compact ? "" : "hidden sm:block"}`} />}
        <span className={`relative grid size-[35px] place-items-center rounded-full border bg-surface ${state === "current" ? "border-current" : "border-border"}`}><Icon size={16} aria-hidden="true" /></span>
        <div className="relative grid gap-0.5">
          <strong className={compact ? "text-[0.69rem] sm:text-caption" : "text-label"}>{trackLabels[status]}</strong>
          <span className="sr-only">{state === "completed" ? "تکمیل شده" : state === "future" ? "در انتظار" : "مرحله فعلی"}</span>
          {!compact && time}
        </div>
      </li>;
    })}
  </ol>;
}

function OrderThumbs({ order, limit = 2 }: { order: MockOrder; limit?: number }) {
  return <div className="flex items-center gap-1.5">
    {order.items.slice(0, limit).map((item) => <Image key={item.variantId} alt="" src={item.image.src} width={49} height={57} sizes="49px" className="h-[57px] w-[49px] rounded-md bg-muted object-cover" />)}
    {order.items.length > limit && <span className="text-caption text-muted-foreground">{formatNumber(order.items.length - limit)} کالای دیگر</span>}
  </div>;
}

export function OrderList({ orders, recent = false }: { orders: readonly MockOrder[]; recent?: boolean }) {
  return <ul className={recent ? "divide-y divide-border" : "grid gap-3"}>
    {orders.map((order) => <li key={order.id} className={recent ? "py-3 first:pt-1 last:pb-0" : accountCard}>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="flex min-w-0 items-center gap-2.5">
          <OrderThumbs order={order} limit={recent ? 1 : 3} />
          <div className="grid min-w-0 gap-0.5 text-label">
            <Link prefetch={false} href={`/account/orders/${order.id}`} aria-label={`جزئیات سفارش ${order.orderNumber}`} className="w-fit font-bold hover:text-accent"><bdi>{order.orderNumber}</bdi></Link>
            <span className="text-caption text-muted-foreground">{formatDate(order.createdAt)} · {formatNumber(order.items.reduce((sum, item) => sum + item.quantity, 0))} کالا</span>
            <strong>{formatPrice(order.pricing.finalTotal)}</strong>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
          <StatusBadge status={order.status} />
          <Link prefetch={false} href={`/account/orders/${order.id}`} className={recent ? "flex min-h-touch items-center gap-0.5 text-caption text-accent hover:underline" : accountButton}>مشاهده جزئیات<ChevronLeft size={15} aria-hidden="true" /></Link>
        </div>
      </div>
    </li>)}
  </ul>;
}

export function ActiveOrder({ order }: { order: MockOrder }) {
  return <section className={`${accountCard} grid gap-4`}>
    <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg">آخرین سفارش فعال</h2><StatusBadge status={order.status} /></div>
    <div className="flex items-center gap-3"><OrderThumbs order={order} limit={1} /><div className="grid gap-0.5 text-label">
      <strong><bdi>{order.orderNumber}</bdi></strong><span className="text-caption text-muted-foreground">{formatDate(order.createdAt)} · {formatNumber(order.items.reduce((sum, item) => sum + item.quantity, 0))} کالا</span>
      <strong>{formatPrice(order.pricing.finalTotal)}</strong>
    </div></div>
    <TrackingTimeline order={order} compact />
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
      <span className="text-caption text-muted-foreground">بازهٔ ارسال آزمایشی · {order.shippingMethod.eta}</span>
      <Link href={`/account/orders/${order.id}#tracking`} className={accountButton}>مشاهده جزئیات و پیگیری<ArrowLeft size={16} aria-hidden="true" /></Link>
    </div>
  </section>;
}

export function OrdersUnavailable() {
  const { refresh } = useAccountData();
  return <AccountEmpty title="خواندن سفارش‌های آزمایشی ممکن نشد." icon={<CircleAlert size={28} />} action={<button className={accountButton} onClick={refresh}>تلاش دوباره</button>}>دسترسی مرورگر به داده‌های این سایت را بررسی کن.</AccountEmpty>;
}

export function OrderHistory({ filter }: { filter: OrderFilter }) {
  const { orders, ordersReady, orderError } = useAccountData();
  if (!ordersReady) return <AccountSkeleton view="orders" />;
  const displayed = filterOrders(orders, filter);
  return <>
    <AccountTitle title="سفارش‌های من">تاریخچهٔ خریدهای آزمایشی و وضعیت سفارش‌هات · {formatNumber(orders.length)} سفارش</AccountTitle>
    {orderError ? <OrdersUnavailable /> : <>
      <nav aria-label="فیلتر وضعیت سفارش" className="mb-4 flex flex-wrap gap-2">
        {(Object.keys(orderFilters) as OrderFilter[]).map((key) => <Link key={key} href={key === "all" ? "/account/orders" : `/account/orders?status=${key}`}
          aria-current={key === filter ? "page" : undefined} className={`action ${key === filter ? "action-primary" : "border-control hover:bg-hover"}`}>{orderFilters[key]}</Link>)}
      </nav>
      {displayed.length ? <OrderList orders={displayed} /> : <AccountEmpty title={orders.length ? "سفارشی با این وضعیت پیدا نشد." : "هنوز سفارشی ثبت نکردی."}
        icon={<ShoppingBag size={30} />} action={orders.length ? <Link href="/account/orders" className={accountButton}>همه سفارش‌ها</Link> : <ShopLink />}>
        {orders.length ? "وضعیت دیگری را انتخاب کن." : "طرح موردعلاقه‌ات رو پیدا کن و داستانت رو با کایا شروع کن."}
      </AccountEmpty>}
    </>}
  </>;
}

function BuyAgain({ order }: { order: MockOrder }) {
  const [products, setProducts] = useState<Awaited<ReturnType<typeof import("../products/service").getProductsByIds>>>();
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const cart = useCart((store) => store.items);
  const hydrated = useCartHydrated();
  const plan = products && planReorder(order.items, products, cart);

  async function open() {
    setLoading(true);
    setNotice("");
    try {
      const { getProductsByIds } = await import("../products/service");
      setProducts(getProductsByIds(order.items.map(({ productId }) => productId)));
    } catch { setNotice("بررسی موجودی ممکن نشد. دوباره تلاش کن."); }
    finally { setLoading(false); }
  }

  return <div className="grid justify-items-start gap-2">
    <button className={accountButton} disabled={!hydrated || loading} onClick={() => void open()} aria-haspopup="dialog">{loading ? "در حال بررسی…" : "خرید دوباره"}</button>
    <div role="status" className="text-label text-accent">{notice}{notice.startsWith("کالاهای") && <Link href="/cart" className="ms-2 underline">مشاهده سبد خرید</Link>}</div>
    {plan && <Modal title="خرید دوباره" mode="dialog" viewKey="reorder" onClose={() => setProducts(undefined)}
      footer={<button className="action action-primary" disabled={!plan.lines.some(({ available }) => available)} onClick={() => {
        if (!products) return;
        const current = useCart.getState().items;
        const fresh = planReorder(order.items, products, current);
        if (fresh.items === current) return;
        useCart.setState({ items: [...fresh.items] });
        setProducts(undefined);
        setNotice("کالاهای قابل خرید به سبد اضافه شدند.");
      }}>تأیید و افزودن به سبد</button>}>
      <p className="text-label text-muted-foreground">قیمت و موجودی امروز برای همان رنگ، سایز و تعداد سفارش بررسی شده است.</p>
      <ul className="mt-3 divide-y divide-border">{plan.lines.map(({ item, available, price }) => <li key={item.variantId} className="grid gap-1 py-3 text-label">
        <strong>{item.productName} · <bdi>{item.size}</bdi> · {formatNumber(item.quantity)} عدد</strong>
        <span className={available ? "text-accent" : "text-error"}>{available && price !== undefined ? `${formatPrice(price)} برای هر عدد` : "موجودی برای این تعداد یا گونه کافی نیست."}</span>
      </li>)}</ul>
    </Modal>}
  </div>;
}

export function OrderDetail({ id }: { id: string }) {
  const { auth } = useAuthSession();
  const { orders, ordersReady, orderError } = useAccountData();
  const order = auth.status === "authenticated" ? getOrderByIdForUser(orders, auth.user.id, id) : undefined;
  useEffect(() => {
    if (order && window.location.hash === "#tracking") document.getElementById("tracking")?.scrollIntoView();
  }, [order]);
  if (!ordersReady) return <AccountSkeleton view="detail" />;
  if (orderError) return <OrdersUnavailable />;
  if (!order) return <AccountEmpty title="سفارش موردنظر در دسترس نیست." icon={<Package size={32} />} action={<Link href="/account/orders" className={accountButton}>بازگشت به سفارش‌ها</Link>} />;
  const { pricing } = order;
  const shipped = orderEvents(order).find(({ status }) => status === "shipped");
  const totals = [
    ["مبلغ اولیه کالاها", pricing.compareAtSubtotal], ["تخفیف محصولات", pricing.productDiscount],
    ["تخفیف کوپن", pricing.couponDiscount], ["هزینه ارسال", pricing.shippingCost], ["مبلغ نهایی", pricing.finalTotal],
  ] as const;

  return <>
    <nav aria-label="مسیر صفحه" className="mb-2"><Link href="/account/orders" className="inline-flex min-h-touch items-center gap-1 text-label text-accent">بازگشت به سفارش‌ها<ChevronLeft size={16} aria-hidden="true" /></Link></nav>
    <AccountTitle title={`سفارش ${order.orderNumber}`}><span className="me-2">{formatDate(order.createdAt, true)}</span><StatusBadge status={order.status} /></AccountTitle>
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
      <div className="grid min-w-0 gap-4">
        <section id="tracking" className={`${accountCard} scroll-mbs-24`}>
          <h2 className="mb-4 text-lg">پیگیری سفارش آزمایشی</h2>
          <TrackingTimeline order={order} />
          {order.status === "cancelled" && <p className="mt-3 text-label text-error">این سفارش لغو شده و فرایند ارسال متوقف شده است.</p>}
        </section>
        <section className={`${accountCard} grid gap-3`}>
          <h2 className="text-lg">کالاهای سفارش</h2>
          <ul className="grid gap-2 divide-y divide-border">{order.items.map((item) => <li key={item.variantId}>
            <ul><ItemPreview name={item.productName} image={item.image} color={item.color} size={item.size} quantity={item.quantity} total={item.lineTotal} /></ul>
            <p className="ps-[61px] pb-2 text-caption text-muted-foreground">هر عدد {formatPrice(item.unitPrice)} · <bdi>{item.sku}</bdi></p>
          </li>)}</ul>
          <BuyAgain order={order} />
        </section>
      </div>
      <div className="grid min-w-0 gap-4">
        <section className={accountCard}><h2 className="mb-3 text-lg">خلاصه مالی</h2>
          <dl className="grid gap-2 text-label [&>div]:flex [&>div]:flex-wrap [&>div]:justify-between [&>div]:gap-1">
            {totals.map(([label, amount], index) => <div key={label} className={index === totals.length - 1 ? "border-t border-border pt-2 font-bold text-accent" : undefined}><dt>{label}</dt><dd>{formatPrice(amount)}</dd></div>)}
            <div><dt>روش پرداخت</dt><dd>{mockPaymentMethod.title}</dd></div>
            <div><dt>وضعیت پرداخت</dt><dd>{paymentLabels[order.paymentStatus]}</dd></div>
          </dl>
        </section>
        <section className={`${accountCard} grid gap-3`}>
          <h2 className="text-lg">نیاز به راهنمایی درباره این سفارش داری؟</h2>
          <Link href={`/account/support/new?orderId=${encodeURIComponent(order.id)}`} className={`${accountButton} justify-self-start`}>ثبت درخواست پشتیبانی</Link>
        </section>
        <section className={`${accountCard} grid gap-2 text-label`}>
          <h2 className="text-lg">اطلاعات ارسال</h2>
          <p>{order.shippingMethod.title}{order.status !== "cancelled" && ` · ${order.shippingMethod.eta}`}</p>
          {shipped && <p>تاریخ ارسال · {formatDate(shipped.at, true)}</p>}
          {order.trackingCode && <p>شناسه رهگیری آزمایشی · <bdi>{order.trackingCode}</bdi></p>}
          <p className="text-muted-foreground">این سفارش برای نمایش فرایند خرید و ارسال است.</p>
        </section>
      </div>
    </div>
  </>;
}
