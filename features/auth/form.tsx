"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, BadgeCheck, CircleAlert } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { authConfig } from "@/config/auth";
import { formatDigits, formatNumber } from "@/lib/format";
import { normalizeDigits } from "@/lib/phone";
import { authMessages, type AuthError, type OtpChallenge, type RegistrationProof, type SignedIn } from "./model";
import { OtpInput, ResendControl, RetryCountdown } from "./otp-input";
import { safeReturnUrl } from "./redirect";
import { demoAccounts } from "./repository";
import { browserAuth } from "./service";
import { useAuthSession } from "./session-provider";
import { AuthSkeleton } from "./shell";

type Flow =
  | { step: "phone"; phone: string; pending?: "request"; error?: AuthError }
  | { step: "verification"; phone: string; challenge: OtpChallenge; code: string; pending?: "verify" | "resend"; error?: AuthError }
  | { step: "registration"; phone: string; proof: RegistrationProof; pending?: "register"; error?: AuthError };

const stepClass = "grid min-w-0 content-start gap-4 motion-safe:transition-[opacity,transform] motion-safe:duration-180 motion-safe:starting:translate-y-[3px] motion-safe:starting:opacity-[.72]";
const headingClass = "scroll-mbs-4 text-[clamp(1.55rem,3.8vw,2.5rem)] leading-[1.28]";
const noticeClass = "rounded-[calc(var(--radius)-2px)] border border-border border-s-[3px] border-s-accent bg-surface px-[11px] py-[9px] text-label text-secondary";
const formClass = "grid min-w-0 gap-[11px]";
const submitClass = "action action-primary min-h-[52px] w-full whitespace-normal [&>svg]:shrink-0";
const textActionClass = "inline-flex min-h-touch items-center gap-[5px] text-label text-accent underline underline-offset-4";
const demoClass = "border-bs border-border pt-[13px] text-label text-muted-foreground";

function ErrorText({ error }: { error: AuthError }) {
  return <p id="auth-field-error" className="flex items-start gap-[6px] text-label text-error [&>svg]:mt-[3px] [&>svg]:shrink-0" role="alert"><CircleAlert size={16} aria-hidden="true" />{authMessages[error.code]}</p>;
}

export function AuthForm() {
  const { auth, signedIn } = useAuthSession();
  const router = useRouter();
  const search = useSearchParams();
  const returnTo = safeReturnUrl(search.get("returnTo"));
  const [flow, setFlow] = useState<Flow>({ step: "phone", phone: "" });
  const busy = useRef(false);
  const phoneRef = useRef<HTMLInputElement>(null);
  const otpRef = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef<Flow["step"]>("phone");

  useEffect(() => {
    if (auth.status === "authenticated") router.replace(returnTo);
  }, [auth.status, router, returnTo]);

  useEffect(() => {
    if (flow.step === previousStep.current) return;
    previousStep.current = flow.step;
    if (flow.step === "verification") otpRef.current?.focus();
    else if (flow.step === "registration") headingRef.current?.focus();
    else phoneRef.current?.focus();
  }, [flow.step]);

  function finish(session: SignedIn) {
    setFlow({ step: "phone", phone: "" });
    signedIn(session);
  }

  async function perform(pending: Flow, action: () => void) {
    if (busy.current) return;
    busy.current = true;
    setFlow(pending);
    try {
      await Promise.resolve();
      action();
    } catch {
      setFlow({ ...pending, pending: undefined, error: { code: "unexpected" } });
    } finally {
      busy.current = false;
    }
  }

  function request(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (flow.step !== "phone") return;
    void perform({ ...flow, error: undefined, pending: "request" }, () => {
      const result = browserAuth.requestOtp(flow.phone);
      if (result.ok) setFlow({ step: "verification", challenge: result.value, phone: flow.phone, code: "" });
      else {
        setFlow({ ...flow, error: result.error });
        phoneRef.current?.focus();
      }
    });
  }

  function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (flow.step !== "verification") return;
    void perform({ ...flow, error: undefined, pending: "verify" }, () => {
      const result = browserAuth.verifyOtp(flow.challenge.id, flow.code);
      if (!result.ok) {
        setFlow({ ...flow, error: result.error });
        otpRef.current?.focus();
      } else if (result.value.kind === "registration") {
        setFlow({ step: "registration", phone: flow.phone, proof: result.value.proof });
      } else finish(result.value.auth);
    });
  }

  function resend() {
    if (flow.step !== "verification") return;
    void perform({ ...flow, pending: "resend" }, () => {
      const result = browserAuth.resendOtp(flow.challenge.id);
      if (!result.ok) setFlow({ ...flow, error: result.error });
      else {
        setFlow({ ...flow, code: "", error: undefined, challenge: result.value });
        otpRef.current?.focus();
      }
    });
  }

  function editNumber() {
    if (busy.current) return;
    if (flow.step === "verification") browserAuth.abandonOtp(flow.challenge.id);
    if (flow.step === "registration") browserAuth.abandonRegistration(flow.proof.id);
    setFlow({ step: "phone", phone: flow.phone });
  }

  function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (flow.step !== "registration") return;
    void perform({ ...flow, error: undefined, pending: "register" }, () => {
      const result = browserAuth.registerUser(flow.proof.id);
      if (result.ok) finish(result.value);
      else setFlow({ ...flow, error: result.error });
    });
  }

  if (auth.status === "initializing" || auth.status === "authenticated") return <AuthSkeleton />;

  if (flow.step === "phone") {
    const phoneError = flow.error && (flow.error.code === "phone" || flow.error.code === "fixture");
    return (
      <section className={stepClass} aria-labelledby="auth-heading">
        <div className="grid gap-[6px] [&>p]:text-label [&>p]:text-muted-foreground">
          <h1 id="auth-heading" className={headingClass}>به کایا خوش اومدی.</h1>
          <p>برای ورود یا ساخت حساب کاربری، شماره موبایلت رو وارد کن.</p>
        </div>
        {auth.status === "expired" && <p className={noticeClass} role="status">نشست آزمایشی‌ات منقضی شده. دوباره وارد شو.</p>}
        {auth.status === "anonymous" && auth.issue && <p className={noticeClass} role="status">
          {auth.issue === "storage" ? authMessages.storage : "نشست قبلی قابل بازیابی نبود. دوباره وارد شو."}
        </p>}
        <form className={formClass} onSubmit={request} method="post" autoComplete="off" noValidate aria-busy={Boolean(flow.pending)}>
          <div className="grid min-w-0 gap-[6px]">
            <label className="text-label font-bold" htmlFor="auth-phone">شماره موبایل</label>
            <input className="min-h-[52px] w-full min-w-0 rounded-panel border border-control bg-surface px-[13px] py-[9px] text-base text-foreground [scroll-margin-block:14px] placeholder:text-muted-foreground aria-invalid:border-error" ref={phoneRef} id="auth-phone" type="tel" inputMode="tel" autoComplete="off" dir="ltr"
              maxLength={24} placeholder="۰۹۱۲۳۴۵۶۷۸۹" value={flow.phone} readOnly={Boolean(flow.pending)}
              aria-invalid={Boolean(phoneError)} aria-describedby={flow.error ? "auth-field-error auth-demo-setup" : "auth-demo-setup"}
              onChange={(event) => setFlow({ ...flow, phone: event.target.value, error: undefined })} />
            {flow.error && <ErrorText error={flow.error} />}
            {flow.error?.availableAt && <RetryCountdown until={flow.error.availableAt} />}
          </div>
          <button type="submit" className={submitClass} disabled={Boolean(flow.pending)}>
            {flow.pending ? "در حال دریافت کد…" : "دریافت کد تأیید"}<ArrowLeft size={17} aria-hidden="true" />
          </button>
        </form>
        <div className={demoClass} id="auth-demo-setup">
          <p>در این نسخه آزمایشی، پیامکی ارسال نمی‌شود. یکی از شماره‌های نمونه را انتخاب کن.</p>
          <div className="mt-[10px] flex flex-wrap gap-2">
            {demoAccounts.map(({ id, phone }, index) => (
              <button key={id} type="button" className="min-h-touch rounded-panel border border-control bg-surface px-2.5 text-secondary tabular-nums hover:bg-muted hover:text-accent" disabled={Boolean(flow.pending)} aria-label={`انتخاب شماره نمونه ${formatNumber(index + 1)}، ${formatDigits(phone)}`}
                onClick={() => { setFlow({ step: "phone", phone }); phoneRef.current?.focus(); }}>
                <bdi dir="ltr">{formatDigits(phone)}</bdi>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (flow.step === "verification") {
    const codeError = flow.error && ["otp-format", "incorrect", "expired", "locked", "invalid-challenge"].includes(flow.error.code);
    const invalid = flow.error?.code === "invalid-challenge";
    return (
      <section className={stepClass} aria-labelledby="auth-heading">
        <div className="grid gap-[6px] [&>p]:text-label [&>p]:text-muted-foreground">
          <h1 id="auth-heading" className={headingClass}>کد تأیید رو وارد کن.</h1>
          <p>کد آزمایشی مربوط به این شماره رو وارد کن.</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-[10px] text-label text-secondary">
          <bdi dir="ltr">{formatDigits(flow.challenge.maskedPhone)}</bdi>
          <button type="button" onClick={editNumber} disabled={Boolean(flow.pending)} className={textActionClass}>ویرایش شماره موبایل</button>
        </div>
        <form className={formClass} onSubmit={verify} noValidate method="post" aria-busy={Boolean(flow.pending)}>
          <OtpInput value={flow.code} inputRef={otpRef} invalid={Boolean(codeError)} onChange={(value) => {
            if (flow.pending) return;
            const retain = flow.error && (flow.error.code === "locked" || flow.error.code === "expired" || invalid);
            setFlow({ ...flow, code: normalizeDigits(value).replace(/[^0-9]/g, "").slice(0, authConfig.otpLength), error: retain ? flow.error : undefined });
          }} />
          {flow.error && <ErrorText error={flow.error} />}
          <button type="submit" className={submitClass} disabled={Boolean(flow.pending) || invalid}>
            {flow.pending === "verify" ? "در حال بررسی کد…" : "تأیید و ادامه"}<ArrowLeft size={17} aria-hidden="true" />
          </button>
        </form>
        {!invalid && <ResendControl challenge={flow.challenge} error={flow.error} disabled={Boolean(flow.pending)} pending={flow.pending === "resend"} onResend={resend} />}
        <p id="auth-demo-code" className={demoClass}>کد تأیید آزمایشی <strong dir="ltr" className="text-accent">{formatDigits(authConfig.code)}</strong> است. پیامکی ارسال نشده است.</p>
      </section>
    );
  }

  return (
    <section className={stepClass} aria-labelledby="auth-heading">
      <div className="grid gap-[6px] [&>p]:text-label [&>p]:text-muted-foreground">
        <h1 ref={headingRef} id="auth-heading" className={headingClass} tabIndex={-1}>به خانواده کایا خوش اومدی.</h1>
        <p>فقط یک قدم تا ساخت حساب کاربری فاصله داری.</p>
      </div>
      <div className={`${noticeClass} flex flex-wrap items-center gap-2`}><BadgeCheck size={19} className="text-accent" aria-hidden="true" /><span>شماره نمونه تأیید شد</span><bdi dir="ltr">{formatDigits(flow.proof.maskedPhone)}</bdi></div>
      <form className={formClass} noValidate method="post" onSubmit={register} aria-busy={Boolean(flow.pending)}>
        <p className="text-label text-muted-foreground">حساب با نام مستعار نمونه ساخته می‌شود.</p>
        {flow.error && <ErrorText error={flow.error} />}
        <button type="submit" className={submitClass} disabled={Boolean(flow.pending) || flow.error?.code === "invalid-proof"}>
          {flow.pending ? "در حال ساخت حساب…" : "ساخت حساب کاربری"}<ArrowLeft size={17} aria-hidden="true" />
        </button>
      </form>
      <button type="button" className={`${textActionClass} justify-self-start`} onClick={editNumber} disabled={Boolean(flow.pending)}>
        <ArrowRight size={16} aria-hidden="true" />بازگشت به شماره موبایل
      </button>
    </section>
  );
}
