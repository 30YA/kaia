"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Headphones } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { BrandMark } from "@/components/ui/brand";
import { fieldProps, focusField, FormField, formControl } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { formatDate, formatDigits } from "@/lib/format";
import { useAccountData } from "../account/data";
import { AccountEmpty, AccountSkeleton, AccountTitle, accountButton, accountCard } from "../account/ui";
import { useAuthSession } from "../auth/session-provider";
import { getOrderByIdForUser } from "../orders/account-service";
import { OrdersUnavailable } from "../orders/account-views";
import {
  memoryNotice, newTicketPath, supportPath, ticketCategories, ticketHref, ticketStatuses, type Ticket, type TicketErrors, type TicketStatus,
} from "./model";
import { getTicketByIdForUser, isTicketCategory } from "./service";
import { useTicketActions } from "./use-ticket-actions";

const newTicketLink = <Link href={newTicketPath} className="action action-primary">ثبت درخواست جدید</Link>;

function TicketStatusBadge({ status }: { status: TicketStatus }) {
  const tone = status === "closed" ? "text-muted-foreground" : status === "resolved" ? "text-success" : "text-accent";
  return <span className={`w-fit rounded-full border border-border bg-muted px-3 py-1 text-label ${tone}`}>{ticketStatuses[status]}</span>;
}

export function TicketList() {
  const { tickets, orders, ordersReady } = useAccountData();
  const [filter, setFilter] = useState<TicketStatus | "all">("all");
  if (!ordersReady) return <AccountSkeleton view="support" />;
  const visible = filter === "all" ? tickets : tickets.filter(({ status }) => status === filter);
  return <>
    <AccountTitle title="درخواست‌های پشتیبانی من">درخواست‌ها و گفتگوهای پشتیبانی آزمایشی‌ات رو اینجا مدیریت کن.</AccountTitle>
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <label className="grid gap-1 text-label"><span>وضعیت درخواست</span>
        <select className={formControl} value={filter} onChange={(event) => {
          const value = event.target.value;
          if (value === "all" || Object.hasOwn(ticketStatuses, value)) setFilter(value as TicketStatus | "all");
        }}>
          <option value="all">همهٔ درخواست‌ها</option>
          {Object.entries(ticketStatuses).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      {tickets.length > 0 && newTicketLink}
    </div>
    {visible.length ? <ul className="grid gap-3">{visible.map((ticket) => {
      const order = ticket.relatedOrderId ? getOrderByIdForUser(orders, ticket.userId, ticket.relatedOrderId) : undefined;
      return <li key={ticket.id} className={`${accountCard} grid gap-2`}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0"><p className="text-caption text-muted-foreground"><bdi>{formatDigits(ticket.ticketNumber)}</bdi></p>
            <h2 className="wrap-anywhere text-lg">{ticket.subject}</h2></div>
          <TicketStatusBadge status={ticket.status} />
        </div>
        <p className="text-label text-muted-foreground">{ticketCategories[ticket.category].label}{order && <> · سفارش <bdi>{formatDigits(order.orderNumber)}</bdi></>}</p>
        <dl className="flex flex-wrap gap-x-5 gap-y-1 text-label text-muted-foreground">
          <div><dt className="inline">ثبت · </dt><dd className="inline">{formatDate(ticket.createdAt)}</dd></div>
          <div><dt className="inline">آخرین تغییر · </dt><dd className="inline">{formatDate(ticket.updatedAt, true)}</dd></div>
        </dl>
        <Link href={ticketHref(ticket.id)} prefetch={false} className={`${accountButton} justify-self-start`}>مشاهده درخواست<ArrowLeft size={17} aria-hidden="true" /></Link>
      </li>;
    })}</ul> : <AccountEmpty title={tickets.length ? "درخواستی با این وضعیت پیدا نشد." : "هنوز درخواست پشتیبانی ثبت نکردی."} icon={<Headphones size={28} />} action={tickets.length ? <button className={accountButton} onClick={() => setFilter("all")}>نمایش همهٔ درخواست‌ها</button> : newTicketLink}>
      {tickets.length ? "برای دیدن گفتگوهای دیگر، فیلتر وضعیت را تغییر بده." : "اگر سوالی درباره خرید یا محصولات داری، از همین‌جا درخواست آزمایشی ثبت کن."}
    </AccountEmpty>}
  </>;
}

export function NewTicket({ orderId, category }: { orderId?: string; category?: string }) {
  const { auth } = useAuthSession();
  const { orders, ordersReady, orderError } = useAccountData();
  if (auth.status !== "authenticated" || !ordersReady) return <AccountSkeleton view="support" />;
  const order = orderId ? getOrderByIdForUser(orders, auth.user.id, orderId) : undefined;
  const initialCategory = category && isTicketCategory(category) ? category : order ? "order" : "";
  return <>
    <AccountTitle title="ثبت درخواست پشتیبانی">برای ثبت آزمایشی، موضوع و جزئیات درخواست را بنویس.</AccountTitle>
    {orderError && <div className="mb-4"><OrdersUnavailable /></div>}
    {orderId && !order && !orderError && <p className="mb-4 text-label text-error" role="status">سفارش پیوندشده در دسترس نیست. از سفارش‌های همین حساب انتخاب کن.</p>}
    <TicketForm key={`${category}:${orderId}:${order?.id}`} initialCategory={initialCategory} orderId={order?.id} />
  </>;
}

function TicketForm({ initialCategory, orderId }: { initialCategory: string; orderId?: string }) {
  const { orders } = useAccountData();
  const router = useRouter();
  const actions = useTicketActions();
  const [category, setCategory] = useState(initialCategory);
  const [errors, setErrors] = useState<TicketErrors>({});
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const submissionId = useRef<string>(null);
  const committed = useRef(false);
  const orderRequired = isTicketCategory(category) && ticketCategories[category].needsOrder;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (committed.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const input = {
      category: String(data.get("category") ?? ""), orderId: String(data.get("orderId") ?? ""),
      subject: String(data.get("subject") ?? ""), description: String(data.get("description") ?? ""),
    };
    submissionId.current ??= crypto.randomUUID();
    const result = actions.create(input, submissionId.current);
    if (!result.ok) {
      const fields = "errors" in result ? result.errors ?? {} : {};
      setErrors(fields);
      setError(Object.keys(fields).length ? "" : result.message);
      if (Object.keys(fields).length) focusField(form, Object.keys(fields)[0]);
      return;
    }
    committed.current = true;
    setSubmitted(true);
    form.reset();
    router.replace(ticketHref(result.ticket.id));
  }

  return <section className={`${accountCard} max-w-3xl`}>
    <p id="ticket-notice" className="mb-4 border-s-2 border-accent bg-muted p-3 text-label leading-loose text-muted-foreground">
      درخواست برای اپراتور ارسال نمی‌شود. اطلاعات شخصی واقعی وارد نکن. {memoryNotice}
    </p>
    <form method="post" onInput={(event) => {
        const name = (event.target as HTMLInputElement).name as keyof typeof errors;
        if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
      }} onSubmit={submit} noValidate aria-describedby="ticket-notice" aria-busy={submitted} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="category" label="دسته‌بندی درخواست" error={errors.category}>
          <select {...fieldProps("category", errors.category)} value={category} onChange={(event) => setCategory(event.target.value)} className={formControl} required>
            <option value="" disabled>انتخاب دسته</option>
            {Object.entries(ticketCategories).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </FormField>
        <FormField id="orderId" label={orderRequired ? "سفارش مرتبط" : "سفارش مرتبط (اختیاری)"} error={errors.orderId}>
          <select {...fieldProps("orderId", errors.orderId)} defaultValue={orderId ?? ""} className={formControl} required={orderRequired}>
            <option value="">{orders.length ? "انتخاب سفارش" : "سفارشی در این حساب وجود ندارد"}</option>
            {orders.map((order) => <option value={order.id} key={order.id}>{formatDigits(order.orderNumber)} · {formatDate(order.createdAt)}</option>)}
          </select>
        </FormField>
      </div>
      {orderRequired && !orders.length && <p className="text-label text-muted-foreground">برای سوال دربارهٔ سفارش مهمان از <Link href="/contact" className="text-accent underline">فرم ارتباط با ما</Link> استفاده کن.</p>}
      <FormField id="subject" label="عنوان درخواست" error={errors.subject}>
        <input {...fieldProps("subject", errors.subject)} className={formControl} maxLength={100} required />
      </FormField>
      <FormField id="description" label="توضیحات آزمایشی" error={errors.description}>
        <textarea {...fieldProps("description", errors.description)} className={formControl} maxLength={2000} rows={5} required />
      </FormField>
      {error && <p role="alert" className="text-error">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button className="action action-primary disabled:opacity-65" disabled={submitted}>{submitted ? "در حال باز کردن درخواست…" : "ثبت درخواست آزمایشی"}</button>
        <Link href={supportPath} className={accountButton}>انصراف</Link>
      </div>
    </form>
  </section>;
}

export function TicketDetail({ ticketId }: { ticketId: string }) {
  const { auth } = useAuthSession();
  const { tickets, orders, ordersReady } = useAccountData();
  if (auth.status !== "authenticated" || !ordersReady) return <AccountSkeleton view="support" />;
  const ticket = getTicketByIdForUser(tickets, auth.user.id, ticketId);
  if (!ticket) return <>
    <AccountTitle title="درخواست پشتیبانی" />
    <AccountEmpty title="درخواست موردنظر در دسترس نیست." icon={<Headphones size={28} />}
      action={<Link href={supportPath} className={accountButton}>بازگشت به درخواست‌ها</Link>}>{memoryNotice}</AccountEmpty>
  </>;
  const order = ticket.relatedOrderId ? getOrderByIdForUser(orders, auth.user.id, ticket.relatedOrderId) : undefined;
  return <>
    <nav aria-label="مسیر صفحه" className="mb-2"><Link href={supportPath} className="inline-flex min-h-touch items-center gap-2 text-label text-accent">بازگشت به درخواست‌ها<ArrowLeft size={16} aria-hidden="true" /></Link></nav>
    <AccountTitle title={ticket.subject}>درخواست آزمایشی · <bdi>{formatDigits(ticket.ticketNumber)}</bdi></AccountTitle>
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
      <aside className={`${accountCard} grid gap-3 xl:order-2`}>
        <h2 className="text-lg">خلاصهٔ درخواست</h2>
        <TicketStatusBadge status={ticket.status} />
        <dl className="grid gap-2 text-label [&_dt]:text-muted-foreground">
          <div><dt>دسته‌بندی</dt><dd>{ticketCategories[ticket.category].label}</dd></div>
          <div><dt>تاریخ ثبت</dt><dd>{formatDate(ticket.createdAt, true)}</dd></div>
          <div><dt>آخرین به‌روزرسانی</dt><dd>{formatDate(ticket.updatedAt, true)}</dd></div>
          {order && <div><dt>سفارش مرتبط</dt><dd><Link href={`/account/orders/${order.id}`} className="inline-flex min-h-touch items-center text-accent underline"><bdi>{formatDigits(order.orderNumber)}</bdi></Link></dd></div>}
        </dl>
      </aside>
      <Conversation key={ticket.id} ticket={ticket} />
    </div>
  </>;
}

const senderLabels = { customer: "شما", support: "پشتیبانی آزمایشی کایا", system: "وضعیت درخواست" };

function Conversation({ ticket }: { ticket: Ticket }) {
  const actions = useTicketActions();
  const [replyError, setReplyError] = useState("");
  const [closeError, setCloseError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirm, setConfirm] = useState(false);
  const closeTrigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const canReply = ticket.status !== "closed" && ticket.status !== "resolved";

  function reply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const content = String(new FormData(form).get("reply") ?? "");
    // The form is synchronously cleared after a successful local write.
    const result = actions.reply(ticket.id, content, crypto.randomUUID());
    if (!result.ok) {
      setReplyError(result.message);
      focusField(form, "reply");
      return;
    }
    form.reset();
    setReplyError("");
    setNotice("پیام آزمایشی ثبت شد.");
  }

  function dismiss() {
    setConfirm(false);
    setCloseError("");
    requestAnimationFrame(() => closeTrigger.current?.focus());
  }

  return <section className="grid min-w-0 gap-3">
    <h2 ref={heading} tabIndex={-1} className="text-xl">گفتگوی آزمایشی</h2>
    <ol className="grid gap-3">
      {ticket.messages.map(({ id, sender, content, createdAt }) => <li key={id}
        className={sender === "system" ? "border-y border-border px-3 py-2 text-label text-muted-foreground" : `${accountCard} ${sender === "support" ? "border-s-accent bg-muted" : ""}`}>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <strong className="flex items-center gap-2 text-label">{sender === "support" && <BrandMark className="w-7 text-accent" />}{senderLabels[sender]}</strong>
          <time className="text-caption text-muted-foreground" dateTime={new Date(createdAt).toISOString()}>{formatDate(createdAt, true)}</time>
        </div>
        <p dir="auto" className="text-start leading-loose wrap-anywhere whitespace-pre-wrap">{content}</p>
      </li>)}
    </ol>
    <p role="status" className={notice ? "text-label text-success" : "sr-only"}>{notice}</p>
    {canReply && <form method="post" noValidate onSubmit={reply} className={`${accountCard} grid gap-3`}>
      <p className="text-label text-muted-foreground">پیام فقط در همین نشست آزمایشی نمایش داده می‌شود. از اطلاعات ساختگی استفاده کن.</p>
      <FormField id="reply" label="پیام جدید" error={replyError}>
        <textarea {...fieldProps("reply", replyError)} className={formControl} maxLength={2000} rows={4} onChange={() => { if (replyError) setReplyError(""); }} required />
      </FormField>
      <button className="action action-primary justify-self-start">ثبت پیام آزمایشی</button>
    </form>}
    {ticket.status !== "closed" && <button type="button" ref={closeTrigger} className={`${accountButton} justify-self-start`} aria-haspopup="dialog" onClick={() => setConfirm(true)}>بستن درخواست</button>}
    {ticket.status === "closed" && <p className="text-label text-muted-foreground">گفتگو بسته شده است.</p>}
    {confirm && <Modal title="درخواست بسته شود؟" viewKey="close-ticket" mode="dialog" onClose={dismiss}>
      <p className="mb-4 leading-loose text-muted-foreground">پس از بستن، گفتگو فقط برای مشاهده در دسترس است. وضعیت سفارش تغییری نمی‌کند.</p>
      {closeError && <p role="alert" className="mb-3 text-label text-error">{closeError}</p>}
      <div className="flex flex-wrap gap-2">
        <button className={accountButton} data-initial-focus onClick={dismiss}>انصراف</button>
        <button className="action action-primary" onClick={() => {
          const result = actions.close(ticket.id);
          if (!result.ok) { setCloseError(result.message); return; }
          setConfirm(false);
          setNotice("درخواست آزمایشی بسته شد.");
          requestAnimationFrame(() => heading.current?.focus());
        }}>تأیید بستن درخواست</button>
      </div>
    </Modal>}
  </section>;
}
