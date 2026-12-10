"use client";

import Image from "next/image";
import { MessageSquare, Star } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { formatDate, formatNumber } from "@/lib/format";
import { useAccountData } from "../account/data";
import { AccountEmpty, AccountSkeleton, AccountTitle, accountButton, accountCard, accountField } from "../account/ui";
import { useAuthSession } from "../auth/session-provider";
import { OrdersUnavailable } from "../orders/account-views";
import type { OrderItem } from "../orders/model";
import { getReviewableProducts, saveReview, type Review } from "./service";
import { useReviewSession } from "./store";

function Editor({ product, review, close, save }: {
  product: OrderItem; review?: Review; close: () => void; save: (rating: number, text: string) => boolean;
}) {
  const id = useId();
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [text, setText] = useState(review?.text ?? "");
  const [error, setError] = useState(false);
  return <Modal title={review ? "ویرایش نظر آزمایشی" : "ثبت نظر آزمایشی"} mode="dialog" viewKey="review-editor" onClose={close}
    footer={<div className="flex flex-wrap gap-2"><button type="submit" form={id} className="action action-primary">ذخیره نظر</button><button type="button" className={accountButton} onClick={close}>انصراف</button></div>}>
    <form id={id} method="post" className="grid gap-3" onSubmit={(event) => {
      event.preventDefault();
      setError(!save(rating, text));
    }}>
      <p className="font-bold">{product.productName}</p>
      <fieldset aria-describedby={error ? `${id}-error` : undefined}>
        <legend className="text-label">امتیاز محصول</legend>
        <div className="flex flex-wrap gap-1">
          {[1, 2, 3, 4, 5].map((value) => <label key={value} className="grid size-touch cursor-pointer place-items-center rounded-lg border border-border has-focus-visible:outline-2 has-focus-visible:outline-ring has-checked:border-accent">
            <input type="radio" name="rating" value={value} checked={value === rating} required className="sr-only" onChange={() => setRating(value)} />
            <Star size={19} className={rating >= value ? "fill-accent text-accent" : "text-muted-foreground"} aria-hidden="true" />
            <span className="sr-only">{formatNumber(value)} از ۵</span>
          </label>)}
        </div>
      </fieldset>
      <label className="grid gap-1 text-label">متن نظر آزمایشی
        <textarea name="review" required minLength={5} maxLength={500} rows={4} value={text} className={accountField}
          aria-invalid={error} aria-describedby={error ? `${id}-error` : undefined} onChange={(event) => setText(event.target.value)} />
      </label>
      <p className="text-caption text-muted-foreground">اطلاعات شخصی وارد نکن. نظر منتشر نمی‌شود و در حافظهٔ نشست می‌ماند.</p>
      {error && <p id={`${id}-error`} role="alert" className="text-label text-error">امتیاز، متن و امکان ثبت نظر برای این محصول را بررسی کن.</p>}
    </form>
  </Modal>;
}

function Product({ item }: { item: OrderItem }) {
  return <div className="flex min-w-0 items-center gap-3">
    <Image src={item.image.src} alt="" width={48} height={57} sizes="48px" className="h-[57px] w-12 rounded-lg object-cover" />
    <h3 className="text-label">{item.productName}</h3>
  </div>;
}

export function ReviewsView() {
  const { auth } = useAuthSession();
  const { orders, ordersReady, orderError } = useAccountData();
  const data = useReviewSession((state) => state.data);
  const [editor, setEditor] = useState<{ item: OrderItem; review?: Review }>();
  const [removing, setRemoving] = useState<Review>();
  const [message, setMessage] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  if (!ordersReady) return <AccountSkeleton view="reviews" />;
  if (orderError) return <OrdersUnavailable />;
  if (auth.status !== "authenticated") return null;
  const { user, session } = auth;
  const reviews = data?.sessionId === session.sessionId ? data.reviews.filter((review) => review.userId === user.id) : [];
  const products = getReviewableProducts(orders, user.id);
  const reviewable = products.filter(({ productId }) => !reviews.some((review) => review.productId === productId));
  const change = (next: readonly Review[]) => useReviewSession.setState({ data: { sessionId: session.sessionId, reviews: next } });
  function close(focusHeading = false) {
    setEditor(undefined);
    setRemoving(undefined);
    requestAnimationFrame(() => (focusHeading ? heading.current : trigger.current)?.focus({ preventScroll: true }));
  }
  return <>
    <AccountTitle title="نظرات من">دربارهٔ کالاهای تحویل‌شده نظرت رو ثبت کن.</AccountTitle>
    <div className="grid gap-4">
      <section className="grid gap-3"><h2 ref={heading} tabIndex={-1}>نظرات ثبت‌شده</h2>
        {reviews.length ? <ul className="grid gap-3">{reviews.map((review) => {
          const item = products.find(({ productId }) => productId === review.productId);
          if (!item) return null;
          return <li key={review.productId} className={`${accountCard} grid gap-2`}>
            <Product item={item} />
            <p className="flex flex-wrap items-center gap-2 text-label text-accent"><Star size={16} aria-hidden="true" />{formatNumber(review.rating)} از ۵ · {formatDate(review.createdAt)} · ثبت آزمایشی</p>
            <p className="wrap-anywhere whitespace-pre-wrap text-label">{review.text}</p>
            <div className="flex flex-wrap gap-2"><button className={accountButton} aria-haspopup="dialog" onClick={(event) => { trigger.current = event.currentTarget; setEditor({ item, review }); }}>ویرایش نظر</button>
              <button className={accountButton} aria-haspopup="dialog" onClick={(event) => { trigger.current = event.currentTarget; setRemoving(review); }}>حذف نظر</button></div>
          </li>;
        })}</ul> : <AccountEmpty title="هنوز نظری ثبت نکردی." icon={<MessageSquare size={28} />}>نظرهای آزمایشی که می‌نویسی اینجا دیده می‌شوند.</AccountEmpty>}
      </section>
      <section className={`${accountCard} grid gap-3`}><h2>محصولات آماده ثبت نظر</h2>
        {reviewable.length ? <ul className="divide-y divide-border">{reviewable.map((item) => <li key={item.productId} className="flex flex-wrap items-center justify-between gap-2 py-2">
          <Product item={item} /><button className={accountButton} aria-haspopup="dialog" onClick={(event) => { trigger.current = event.currentTarget; setEditor({ item }); }}>ثبت نظر</button>
        </li>)}</ul> : <p className="text-label text-muted-foreground">محصول تحویل‌شده‌ای برای ثبت نظر تازه نداری.</p>}
      </section>
    </div>
    <p role="status" className="mt-2 text-label text-accent">{message}</p>
    {editor && <Editor product={editor.item} review={editor.review} close={() => close()} save={(rating, text) => {
      const updated = saveReview(reviews, orders, user.id, editor.item.productId, rating, text, Boolean(editor.review));
      if (!updated) return false;
      change(updated);
      setMessage("نظر آزمایشی ذخیره شد.");
      close(true);
      return true;
    }} />}
    {removing && <Modal title="نظر آزمایشی حذف شود؟" mode="dialog" viewKey="remove-review" onClose={() => close()}
      footer={<div className="flex flex-wrap gap-2"><button className="action action-primary" onClick={() => {
        change(reviews.filter(({ productId }) => productId !== removing.productId));
        setMessage("نظر آزمایشی حذف شد.");
        close(true);
      }}>حذف نظر</button><button data-initial-focus className={accountButton} onClick={() => close()}>انصراف</button></div>}>
      <p>پس از حذف، می‌توانی برای این محصول دوباره نظر ثبت کنی.</p>
    </Modal>}
  </>;
}
