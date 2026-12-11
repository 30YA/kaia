"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { fieldProps, focusField, FormField, formControl } from "@/components/ui/form-field";
import { contactTopics, submitMockContact, type ContactErrors } from "./service";

const subscribeToHydration = () => () => {};

export function ContactForm() {
  const hydrated = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<ContactErrors>({});
  const registered = useRef(false);
  const result = useRef<HTMLDivElement>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (registered.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const input = {
      name: String(data.get("name") ?? ""), channel: String(data.get("channel") ?? ""),
      order: String(data.get("order") ?? ""), topic: String(data.get("topic") ?? ""),
      message: String(data.get("message") ?? ""),
    };
    const submission = submitMockContact(input);
    if (!submission.ok) {
      setErrors(submission.errors);
      focusField(form, Object.keys(submission.errors)[0]);
      return;
    }
    registered.current = true;
    form.reset();
    setErrors({});
    setSubmitted(true);
    requestAnimationFrame(() => result.current?.focus());
  }

  return <>
    <h2 className="text-xl md:text-2xl">پیامت رو با ما در میان بگذار.</h2>
    <p id="contact-notice" className="mt-2 mb-5 text-label leading-loose text-muted-foreground">این فرم در نسخه آزمایشی فعال است و پیام واقعی ارسال نمی‌کند. لطفاً اطلاعات شخصی واقعی وارد نکن.</p>
    {submitted ? <div ref={result} tabIndex={-1} role="status" className="grid justify-items-start gap-3 rounded-panel border border-accent bg-muted p-4">
      <p>ثبت آزمایشی پیام با موفقیت انجام شد. در این نسخه پیامی برای تیم پشتیبانی ارسال نمی‌شود.</p>
      <Link href="/account/support/new" className="text-accent underline underline-offset-4">ثبت درخواست قابل پیگیری در حساب</Link>
      <button type="button" className="action border-control" onClick={() => {
        registered.current = false;
        setSubmitted(false);
        requestAnimationFrame(() => document.getElementById("name")?.focus());
      }}>نوشتن پیام دیگر</button>
    </div> : <form method="post" noValidate onInput={(event) => {
        const name = (event.target as HTMLInputElement).name as keyof typeof errors;
        if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
      }} onSubmit={submit} aria-describedby="contact-notice" className="grid gap-4">
      <fieldset disabled={!hydrated} className="grid min-w-0 gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="name" label="نام نمایشی آزمایشی" error={errors.name}>
            <input {...fieldProps("name", errors.name)} className={formControl} maxLength={60} autoComplete="off" required />
          </FormField>
          <FormField id="channel" label="ایمیل یا موبایل آزمایشی" error={errors.channel}>
            <input {...fieldProps("channel", errors.channel)} className={formControl} maxLength={120} dir="ltr" autoComplete="off" required />
          </FormField>
          <FormField id="topic" label="موضوع پیام" error={errors.topic}>
            <select {...fieldProps("topic", errors.topic)} className={formControl} defaultValue="" required>
              <option value="" disabled>انتخاب موضوع</option>
              {Object.entries(contactTopics).map(([id, title]) => <option key={id} value={id}>{title}</option>)}
            </select>
          </FormField>
          <FormField id="order" label="شماره سفارش آزمایشی (اختیاری)" error={errors.order}>
            <input {...fieldProps("order", errors.order)} className={formControl} dir="ltr" maxLength={24} autoComplete="off" />
          </FormField>
        </div>
        <FormField id="message" label="متن پیام" error={errors.message}>
          <textarea {...fieldProps("message", errors.message)} className={`${formControl} resize-y`} rows={4} maxLength={2000} required />
        </FormField>
        <button className="action action-primary min-h-12">ثبت پیام آزمایشی</button>
      </fieldset>
    </form>}
  </>;
}
