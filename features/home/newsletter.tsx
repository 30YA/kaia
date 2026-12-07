"use client";

import { ArrowLeft, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";

export function Newsletter() {
  const [status, setStatus] = useState<"idle" | "error" | "success">("idle");

  function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      setStatus("error");
      form.querySelector("input")?.focus();
      return;
    }
    form.reset();
    setStatus("success");
  }

  return (
    <form onSubmit={subscribe} noValidate>
      <div className="flex gap-1 rounded-lg border border-footer-line bg-campaign p-1 text-campaign-foreground">
        <label className="flex min-w-0 flex-auto items-center gap-2.5 ps-3.5"><Mail className="shrink-0" size={20} aria-hidden="true" /><span className="sr-only">نشانی ایمیل</span>
          <input className="min-h-[42px] w-full min-w-0 px-1 text-label placeholder-shown:[direction:rtl] focus-visible:-outline-offset-2" type="email" name="email" dir="ltr" autoComplete="email" required aria-invalid={status === "error"}
            aria-describedby="newsletter-details newsletter-feedback" placeholder="نشانی ایمیل" onChange={() => { if (status !== "idle") setStatus("idle"); }} />
        </label>
        <button type="submit" className="action bg-campaign-button text-campaign-button-foreground hover:bg-image-accent focus-visible:outline-paper">عضویت<ArrowLeft size={17} aria-hidden="true" /></button>
      </div>
      <p className="mt-[5px] min-h-[1.5em] text-label text-footer-copy data-[status=error]:font-bold" id="newsletter-feedback" role="status" data-status={status}>
        {status === "error" && "یک نشانی ایمیل معتبر وارد کن."}
        {status === "success" && "فرم نمایشی با موفقیت تکمیل شد."}
      </p>
    </form>
  );
}
