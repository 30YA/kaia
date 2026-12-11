"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CircleAlert, ShoppingBag } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { CheckoutAddresses } from "../addresses/checkout-addresses";
import { prefillAddress } from "../addresses/service";
import { demoAccounts, getCurrentSession } from "../auth/repository";
import { useAuthSession } from "../auth/session-provider";
import { Modal } from "@/components/ui/modal";
import { formatPrice } from "@/lib/format";
import { cartSummaryTotalClass, cartTextActionClass } from "../cart/styles";
import { checkoutCardClass, checkoutGridClass } from "./styles";
import { CheckoutProgress } from "../cart/cart-shell";
import { readCheckoutCart, refreshCartFromStorage, synchronizePurchasedCart, useCart, useCartHydrated } from "../cart/store";
import { mockPaymentMethod, type PaymentAttempt, type PaymentOutcome } from "../payments/model";
import { cancelPayment, completeMockPayment, completedPayment, initiatePayment, withCheckoutLock } from "../payments/service";
import type { CheckoutProduct } from "./catalog";
import { useCheckoutDraft } from "./draft";
import { checkoutQuote, emptyShippingForm, normalizeShippingForm, updateShippingField, validateShipping, type ShippingField } from "./model";
import { ReviewSections } from "./review";
import { readCheckoutSession, startCheckoutSession } from "./session";
import { ShippingFormFields } from "./shipping-form";
import { CheckoutSkeleton } from "./shell";
import { createOrderSnapshot, reviewedCheckout } from "./submission";
import { CheckoutSummary } from "./summary";

const changedMessage = "سبد خرید یا مبلغ سفارش تغییر کرده است. مبلغ و کالاها را دوباره بررسی کنید.";
const storageMessage = "ثبت اطلاعات آزمایشی در این مرورگر ممکن نشد. دوباره تلاش کنید.";

const alertClass = "rounded-[calc(var(--radius)-2px)] border border-border border-s-[3px] border-s-accent bg-surface px-3 py-[9px] text-label text-secondary";

function CartGuard({ empty }: { empty: boolean }) {
  return (
    <section className={`${checkoutCardClass} grid min-h-[270px] place-content-center justify-items-center gap-3 text-center [&>svg]:text-accent`}>
      {empty ? <ShoppingBag size={36} aria-hidden="true" /> : <CircleAlert size={36} aria-hidden="true" />}
      <h2>{empty ? "سبد خرید شما خالی است." : "سبد خرید نیاز به بررسی دارد."}</h2>
      <p className="text-muted-foreground">{empty ? "برای شروع، محصولی به سبد اضافه کنید." : "پیش از ادامه، کالاهای ناموجود، تعداد یا قیمت اقلام را در سبد بررسی کنید."}</p>
      <Link href={empty ? "/products" : "/cart"} className="action action-primary">{empty ? "مشاهده محصولات" : "بازگشت به سبد خرید"}</Link>
    </section>
  );
}

export function Checkout({ products }: { products: readonly CheckoutProduct[] }) {
  const router = useRouter();
  const search = useSearchParams();
  const { auth } = useAuthSession();
  const customer = auth.status === "authenticated" ? auth : undefined;
  const userId = customer?.user.id;
  const authSessionId = customer?.session.sessionId;
  const [selectedAddress, setSelectedAddress] = useState("");
  const hydrated = useCartHydrated();
  const items = useCart((store) => store.items);
  const couponCode = useCart((store) => store.couponCode);
  const [draft, setDraft] = useCheckoutDraft();
  const { form, payment } = draft;
  const { provinceId, cityId, shippingMethodId } = form;
  const quote = useMemo(() => checkoutQuote(items, products, couponCode, { provinceId, cityId, shippingMethodId }),
    [items, products, couponCode, provinceId, cityId, shippingMethodId]);
  const fieldErrors = validateShipping(form);
  const requestedReview = search.get("step") === "review";
  const review = requestedReview && Object.keys(fieldErrors).length === 0;
  const [recovering, setRecovering] = useState(requestedReview && !review);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [paymentError, setPaymentError] = useState(false);
  const [notice, setNotice] = useState("");
  const [attempt, setAttempt] = useState<PaymentAttempt>();
  const [processing, setProcessing] = useState(false);
  const busy = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef<boolean | undefined>(undefined);
  const summary = quote.summary;
  const couponInvalid = summary.coupon.status !== "none" && summary.coupon.status !== "active";
  const changed = review && draft.reviewedQuote !== quote.fingerprint;
  const cartValid = items.length > 0 && summary.invalidCount === 0 && summary.priceValid;

  useEffect(() => {
    if (!hydrated || auth.status === "initializing") return;
    let current = true;
    withCheckoutLock(() => {
      const sessionId = readCheckoutSession(userId);
      return sessionId ? completedPayment(localStorage, sessionId) : undefined;
    }).then((previous) => {
      if (!current) return;
      if (previous) router.replace(`/checkout/result?attempt=${previous.id}`);
      else setSessionChecked(true);
    }).catch(() => { if (current) setSessionChecked(true); });
    return () => { current = false; };
  }, [auth.status, hydrated, router, userId]);

  useEffect(() => {
    if (!hydrated || !requestedReview || review) return;
    window.history.replaceState(null, "", "/checkout?step=shipping");
  }, [hydrated, requestedReview, review]);

  useEffect(() => {
    if (!hydrated || !sessionChecked || !cartValid) return;
    if (previousStep.current !== review && (review || previousStep.current !== undefined || requestedReview)) heading.current?.focus();
    previousStep.current = review;
  }, [review, hydrated, sessionChecked, cartValid, requestedReview]);

  function changeField(field: ShippingField, value: string) {
    setDraft((current) => ({ ...current, form: updateShippingField(current.form, field, value) }));
    setRecovering(false);
  }

  function goToShipping() {
    setPaymentError(false);
    setNotice("");
    window.history.pushState(null, "", "/checkout?step=shipping");
  }

  function focusField(formElement: HTMLFormElement, name: string) {
    const target = formElement.querySelector<HTMLElement>(`[name="${name}"]`);
    requestAnimationFrame(() => target?.focus());
  }

  function goToReview(formElement: HTMLFormElement) {
    setSubmitted(true);
    const firstError = Object.keys(fieldErrors)[0];
    if (firstError) {
      focusField(formElement, firstError);
      return;
    }
    if (!quote.ready || !quote.method) return;
    setDraft((current) => ({ ...current, form: normalizeShippingForm(current.form), reviewedQuote: quote.fingerprint }));
    setNotice("");
    window.history.pushState(null, "", "/checkout?step=review");
  }

  async function beginPayment() {
    if (busy.current || changed) return;
    busy.current = true;
    setProcessing(true);
    setNotice("");
    try {
      const sessionId = draft.sessionId ?? startCheckoutSession(userId);
      const next = await withCheckoutLock(() => {
        const fresh = reviewedCheckout(readCheckoutCart(), products, form, payment);
        if (!fresh || fresh.fingerprint !== quote.fingerprint) return undefined;
        return initiatePayment(localStorage, sessionId, fresh.fingerprint, fresh.summary.estimatedTotal);
      });
      if (!next) {
        await refreshCartFromStorage();
        setNotice(changedMessage);
        return;
      }
      setDraft((current) => ({ ...current, sessionId, reviewedQuote: quote.fingerprint }));
      if (next.status === "success") {
        router.push(`/checkout/result?attempt=${next.id}`);
      } else {
        setAttempt(next);
      }
    } catch {
      setNotice(storageMessage);
    } finally {
      busy.current = false;
      setProcessing(false);
    }
  }

  async function finishPayment(outcome: PaymentOutcome) {
    if (!attempt || busy.current) return;
    busy.current = true;
    setProcessing(true);
    setNotice("");
    try {
      const result = await withCheckoutLock(async () => {
        if (outcome === "cancelled") return cancelPayment(localStorage, attempt.id, attempt.sessionId);
        if (outcome === "failed") return completeMockPayment(localStorage, attempt.id, attempt.sessionId, outcome);
        const live = getCurrentSession(sessionStorage, Date.now());
        const currentSessionId = live.status === "authenticated" ? live.session.sessionId : undefined;
        const fresh = reviewedCheckout(readCheckoutCart(), products, form, payment);
        if (currentSessionId !== authSessionId || !fresh || fresh.fingerprint !== attempt.fingerprint) {
          cancelPayment(localStorage, attempt.id, attempt.sessionId);
          return undefined;
        }
        const completed = completeMockPayment(localStorage, attempt.id, attempt.sessionId, "success", {
          fingerprint: fresh.fingerprint,
          order: createOrderSnapshot(fresh, userId),
        });
        if (completed?.order) {
          try {
            await synchronizePurchasedCart(completed.order);
          } catch {
            // The result route retries reconciliation from the persisted order.
          }
        }
        return completed;
      });
      if (!result) {
        await refreshCartFromStorage();
        setAttempt(undefined);
        setNotice(changedMessage);
        requestAnimationFrame(() => heading.current?.focus());
        return;
      }
      setAttempt(undefined);
      router.push(`/checkout/result?attempt=${result.attempt.id}`);
    } catch {
      setNotice(storageMessage);
    } finally {
      busy.current = false;
      setProcessing(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!review) {
      goToReview(event.currentTarget);
      return;
    }
    if (payment !== mockPaymentMethod.id) {
      setPaymentError(true);
      focusField(event.currentTarget, "payment");
      return;
    }
    if (quote.ready && quote.method) void beginPayment();
  }

  if (!hydrated || !sessionChecked) return <CheckoutSkeleton />;
  if (!cartValid && !attempt) return <><CheckoutProgress activeStep={1} /><CartGuard empty={items.length === 0} /></>;

  return (
    <>
      <CheckoutProgress activeStep={review ? 2 : 1} />
      {auth.status === "expired" && <p className={`${alertClass} mb-3`} role="status">نشست آزمایشی به پایان رسید و فرم ارسال پاک شد. دوباره وارد شو یا به‌صورت مهمان ادامه بده.</p>}
      <div className={checkoutGridClass}>
        <CheckoutSummary quote={quote} couponCode={couponCode} products={products} />
        <form className="grid min-w-0 gap-3.5 lg:col-start-1 lg:row-start-1" noValidate autoComplete="off" method="post" onSubmit={submit}>
          <div className="mb-0.5 [&>h2]:scroll-mbs-[86px] [&>p]:mb-[3px]">
            <p className="text-caption text-accent">{review ? "مرحله ۳ از ۳" : "مرحله ۲ از ۳"}</p>
            <h2 ref={heading} tabIndex={-1}>{review ? "بررسی و پرداخت سفارش" : "اطلاعات و روش ارسال"}</h2>
          </div>
          {recovering && !review && <p className={alertClass} role="status">برای ادامه، اطلاعات ارسال را دوباره وارد کنید. سبد خرید شما محفوظ است.</p>}
          {couponInvalid && <p className={alertClass} role="alert">کد تخفیف دیگر قابل استفاده نیست. برای ادامه، آن را در خلاصه سفارش حذف کنید.</p>}
          {(notice || changed) && !attempt && <p className={alertClass} role="alert">{notice || changedMessage}</p>}
          {review && quote.method && summary.shippingCost !== null ? (
            <ReviewSections form={form} shipping={quote.method} cost={summary.shippingCost} payment={payment} error={paymentError} onEdit={goToShipping}
              onPayment={() => {
                setPaymentError(false);
                setDraft((current) => ({ ...current, payment: mockPaymentMethod.id }));
              }} />
          ) : <>
            {customer && <CheckoutAddresses userId={customer.user.id} sessionId={customer.session.sessionId} selected={selectedAddress}
              onSelect={(address) => {
                setSelectedAddress(address?.id ?? "");
                setRecovering(false);
                setDraft((current) => ({ ...current, reviewedQuote: null, form: address
                  ? prefillAddress({ ...current.form, phoneNumber: current.form.phoneNumber || demoAccounts.find(({ id }) => id === userId)?.phone || "" }, address)
                  : { ...emptyShippingForm, phoneNumber: current.form.phoneNumber, email: current.form.email } }));
              }} />}
            <ShippingFormFields form={form} errors={submitted ? fieldErrors : {}} discountedSubtotal={summary.discountedSubtotal} onChange={changeField} signedIn={Boolean(customer)} />
          </>}
          {review && <button type="button" className={`${cartTextActionClass} justify-self-start underline underline-offset-4`} onClick={goToShipping}>بازگشت به اطلاعات ارسال</button>}
          <div data-checkout-actions className="grid grid-cols-[minmax(0,1fr)] gap-x-3 gap-y-[7px] rounded-panel border border-border bg-surface p-[11px] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center checkout-sticky:fixed checkout-sticky:inset-x-0 checkout-sticky:bottom-0 checkout-sticky:z-[calc(var(--layer-header)-1)] checkout-sticky:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)] checkout-sticky:rounded-none checkout-sticky:pt-2 checkout-sticky:pb-[calc(7px+env(safe-area-inset-bottom))] checkout-sticky:ps-[max(var(--gutter),env(safe-area-inset-right))] checkout-sticky:pe-[max(var(--gutter),env(safe-area-inset-left))]">
            <div data-checkout-action-total className="grid content-center gap-px text-caption text-muted-foreground [&>strong]:text-label [&>strong]:text-accent"><span>{summary.shippingCost === null ? "مبلغ فعلی سفارش" : "مبلغ نهایی سفارش"}</span><strong>{formatPrice(summary.estimatedTotal)}</strong></div>
            <button type="submit" className="action action-primary whitespace-normal checkout-mobile:px-1.5 checkout-mobile:text-caption" disabled={processing || couponInvalid || !cartValid || changed}>
              {processing ? "در حال بررسی…" : review ? "ثبت سفارش و پرداخت آزمایشی" : "ادامه و بررسی سفارش"}
              <ArrowLeft size={17} className="shrink-0" aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
      {attempt && (
        <Modal title="شبیه‌ساز پرداخت آزمایشی" viewKey={attempt.id} mode="dialog" onClose={() => void finishPayment("cancelled")}>
          <div className="grid min-w-0 gap-3.5 [&>.action]:whitespace-normal" aria-busy={processing}>
            <p className="text-muted-foreground">نتیجهٔ آزمایشی را انتخاب کنید. هیچ مبلغی از حساب شما کسر نمی‌شود.</p>
            <div className={cartSummaryTotalClass}><span>مبلغ سفارش</span><strong className="text-accent">{formatPrice(attempt.amount)}</strong></div>
            {notice && <p className={alertClass} role="alert">{notice}</p>}
            {processing && <p role="status" className="text-label">در حال ثبت نتیجه…</p>}
            <button type="button" className="action action-primary" disabled={processing} onClick={() => void finishPayment("success")}>شبیه‌سازی پرداخت موفق</button>
            <button type="button" className="action border-control hover:bg-hover" disabled={processing} onClick={() => void finishPayment("failed")}>شبیه‌سازی پرداخت ناموفق</button>
            <button type="button" className="action hover:bg-hover" disabled={processing} onClick={() => void finishPayment("cancelled")}>انصراف از پرداخت</button>
          </div>
        </Modal>
      )}
    </>
  );
}
