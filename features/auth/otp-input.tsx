"use client";

import { useEffect, useState, type RefObject } from "react";
import { authConfig } from "@/config/auth";
import { formatNumber } from "@/lib/format";
import type { AuthError, OtpChallenge } from "./model";

export function OtpInput({ value, onChange, inputRef, invalid }: {
  value: string;
  onChange: (value: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  invalid: boolean;
}) {
  const [caret, setCaret] = useState(0);
  return (
    <div className="grid min-w-0 gap-[6px]">
      <label className="text-label font-bold" htmlFor="auth-otp">کد تأیید</label>
      <div className="group relative" dir="ltr">
        <div className="grid grid-cols-6 gap-[clamp(4px,1.4vw,9px)]" aria-hidden="true">
          {Array.from({ length: authConfig.otpLength }, (_, index) =>
            <span key={index} className="grid min-h-[55px] min-w-0 place-items-center rounded-panel border border-control bg-surface text-[clamp(1.1rem,3vw,1.42rem)] text-secondary tabular-nums data-[invalid=true]:border-error group-focus-within:data-[caret=true]:outline-2 group-focus-within:data-[caret=true]:-outline-offset-2 group-focus-within:data-[caret=true]:outline-ring" data-caret={Math.min(caret, authConfig.otpLength - 1) === index} data-invalid={invalid}>
              {value[index] ? formatNumber(Number(value[index])) : "·"}
            </span>)}
        </div>
        <input className="absolute inset-0 min-h-[55px] w-full opacity-0 [scroll-margin-block:14px]" ref={inputRef} id="auth-otp" value={value} inputMode="numeric" dir="ltr" autoComplete="one-time-code"
          aria-invalid={invalid} aria-describedby={invalid ? "auth-field-error auth-demo-code" : "auth-demo-code"}
          onChange={(event) => {
            onChange(event.target.value);
            setCaret(event.target.selectionStart ?? 0);
          }}
          onSelect={(event) => setCaret(event.currentTarget.selectionStart ?? 0)} />
      </div>
    </div>
  );
}

function useRemaining(deadline: number) {
  const [seconds, setSeconds] = useState(() => Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
  useEffect(() => {
    let timer: number | undefined;
    let active = true;
    function refresh() {
      if (!active) return;
      window.clearTimeout(timer);
      const remaining = Math.max(0, deadline - Date.now());
      setSeconds(Math.ceil(remaining / 1000));
      if (remaining > 0) timer = window.setTimeout(refresh, remaining % 1000 || 1000);
    }
    queueMicrotask(refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [deadline]);
  return seconds;
}

function clockLabel(seconds: number) {
  const number = new Intl.NumberFormat("fa-IR", { minimumIntegerDigits: 2, useGrouping: false });
  return `${number.format(Math.floor(seconds / 60))}:${number.format(seconds % 60)}`;
}

export function ResendControl({ challenge, error, disabled, pending, onResend }: {
  challenge: OtpChallenge;
  error?: AuthError;
  disabled: boolean;
  pending: boolean;
  onResend: () => void;
}) {
  const deadline = Math.max(challenge.resendAvailableAt, error?.availableAt ?? 0);
  const remaining = useRemaining(deadline);
  const validity = useRemaining(challenge.expiresAt);
  return (
    <div className="flex min-h-touch flex-wrap items-center gap-x-[10px]">
      {validity === 0 && !error && <p className="text-caption text-muted-foreground" role="status">مهلت این کد به پایان رسیده است.</p>}
      {remaining > 0 ? <p className="text-label text-muted-foreground">ارسال مجدد کد تا <bdi dir="ltr">{clockLabel(remaining)}</bdi> دیگر</p>
        : <button type="button" className="inline-flex min-h-touch items-center text-label text-accent underline underline-offset-4" disabled={disabled} onClick={onResend}>{pending ? "در حال ارسال مجدد…" : "ارسال مجدد کد"}</button>}
      <span role="status" className="sr-only">{remaining === 0 ? "ارسال مجدد کد در دسترس است." : ""}</span>
    </div>
  );
}

export function RetryCountdown({ until }: { until: number }) {
  const remaining = useRemaining(until);
  return remaining > 0 ? <p className="text-caption text-muted-foreground">زمان باقی‌مانده <bdi dir="ltr">{clockLabel(remaining)}</bdi></p> : null;
}
