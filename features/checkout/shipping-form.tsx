"use client";

import { MapPin, Truck, UserRound } from "lucide-react";
import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { formatPrice } from "@/lib/format";
import { availableShipping, provinces, shippingCharge } from "../shipping/service";
import type { FieldErrors, ShippingField, ShippingForm } from "./model";

import { checkoutCardClass, checkoutFieldsClass, checkoutOptionBodyClass, checkoutOptionClass, checkoutRadioClass, checkoutSectionTitleClass } from "./styles";

const controlClass = "min-h-12 w-full min-w-0 scroll-mbs-24 rounded-[calc(var(--radius)-2px)] border border-control bg-background px-[11px] py-[9px] text-base text-foreground placeholder:text-muted-foreground aria-invalid:border-error";

type FieldConfig = { name: ShippingField; label: string; optional?: boolean; props?: InputHTMLAttributes<HTMLInputElement> };

const recipientFields: FieldConfig[] = [
  { name: "firstName", label: "نام", props: { maxLength: 85, autoComplete: "off", placeholder: "نام گیرنده" } },
  { name: "lastName", label: "نام خانوادگی", props: { maxLength: 85, autoComplete: "off", placeholder: "نام خانوادگی گیرنده" } },
  { name: "phoneNumber", label: "شماره موبایل", props: { type: "tel", dir: "ltr", inputMode: "tel", maxLength: 20, placeholder: "۰۹۱۲۳۴۵۶۷۸۹" } },
  { name: "email", label: "ایمیل", optional: true, props: { type: "email", dir: "ltr", maxLength: 150, placeholder: "name@example.test", spellCheck: false } },
];

const buildingFields: FieldConfig[] = [
  { name: "postalCode", label: "کد پستی", props: { dir: "ltr", inputMode: "numeric", maxLength: 14, placeholder: "۱۰ رقم" } },
  { name: "buildingNumber", label: "پلاک", props: { maxLength: 16 } },
  { name: "unitNumber", label: "واحد", optional: true, props: { maxLength: 16 } },
];

function Field({ id, label, error, optional, children }: { id: string; label: string; error?: string; optional?: boolean; children: ReactNode }) {
  return (
    <div className="grid min-w-0 content-start gap-[5px] text-label">
      <label htmlFor={id} className="font-bold">{label}{optional && <span className="ms-1 text-caption text-muted-foreground"> (اختیاری)</span>}</label>
      {children}
      {error && <p className="text-caption text-error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}

export function AddressFormFields({ form, errors, onChange, compact = false }: {
  form: Pick<ShippingForm, "provinceId" | "cityId" | "addressLine" | "postalCode" | "buildingNumber" | "unitNumber"> & Partial<Pick<ShippingForm, "deliveryNotes">>;
  errors: FieldErrors;
  onChange: (field: ShippingField, value: string) => void;
  compact?: boolean;
}) {
  const prefix = useId();
  const province = provinces.find(({ id }) => id === form.provinceId);
  function attributes(name: ShippingField) {
    const id = `${prefix}-${name}`;
    return {
      id, name, value: form[name as keyof typeof form], "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? `${id}-error` : undefined,
    };
  }
  function text({ name, label, optional, props }: FieldConfig) {
    const attrs = attributes(name);
    return (
      <Field key={name} id={attrs.id} label={label} optional={optional} error={errors[name]}>
        <input {...props} {...attrs} className={controlClass} required={!optional} onChange={(event) => onChange(name, event.target.value)} />
      </Field>
    );
  }
  const address = attributes("addressLine");
  const notes = attributes("deliveryNotes");
  const provinceField = attributes("provinceId");
  const cityField = attributes("cityId");

  return (
      <section className={`${checkoutCardClass} [&>:not(:first-child)]:mt-[13px]`} aria-labelledby={`${prefix}-address-heading`}>
        <h3 id={`${prefix}-address-heading`} className={`${checkoutSectionTitleClass} mb-[9px]`}><MapPin size={20} aria-hidden="true" />آدرس و اطلاعات ارسال</h3>
        <div className={`${checkoutFieldsClass} sm:grid-cols-2`}>
          <Field id={provinceField.id} label="استان" error={errors.provinceId}>
            <select {...provinceField} className={controlClass} required onChange={(event) => onChange("provinceId", event.target.value)}>
              <option value="">انتخاب استان</option>
              {provinces.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
            </select>
          </Field>
          <Field id={cityField.id} label="شهر" error={errors.cityId}>
            <select {...cityField} className={`${controlClass} disabled:opacity-70`} required disabled={!province} onChange={(event) => onChange("cityId", event.target.value)}>
              <option value="">{province ? "انتخاب شهر" : "ابتدا استان را انتخاب کنید"}</option>
              {province?.cities.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
            </select>
          </Field>
        </div>
        <p className="text-caption text-muted-foreground">فهرست مقصدها برای این نسخه آزمایشی محدود است.</p>
        <Field id={address.id} label="آدرس کامل" error={errors.addressLine}>
          <textarea {...address} className={`${controlClass} resize-y`} required rows={2} maxLength={350} placeholder="خیابان، کوچه و نشانی ساختمان" onChange={(event) => onChange("addressLine", event.target.value)} />
        </Field>
        <div className={`${checkoutFieldsClass} sm:grid-cols-[1.35fr_1fr_1fr]`}>{buildingFields.map(text)}</div>
        {!compact && <Field id={notes.id} label="توضیحات ارسال" optional>
          <textarea {...notes} className={`${controlClass} resize-y`} rows={2} maxLength={300} placeholder="توضیح تکمیلی برای تحویل" onChange={(event) => onChange("deliveryNotes", event.target.value)} />
        </Field>}
      </section>
  );
}

export function ShippingFormFields({ form, errors, discountedSubtotal, onChange, signedIn }: {
  form: ShippingForm;
  signedIn?: boolean;
  errors: FieldErrors;
  discountedSubtotal: number;
  onChange: (field: ShippingField, value: string) => void;
}) {
  const prefix = useId();
  const methods = availableShipping(form.provinceId, form.cityId);
  const shippingError = errors.shippingMethodId;
  function attributes(name: ShippingField) {
    const id = `${prefix}-${name}`;
    return {
      id, name, value: form[name], "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? `${id}-error` : undefined,
    };
  }
  function text({ name, label, optional, props }: FieldConfig) {
    const attrs = attributes(name);
    return (
      <Field key={name} id={attrs.id} label={label} optional={optional} error={errors[name]}>
        <input {...props} {...attrs} className={controlClass} required={!optional} onChange={(event) => onChange(name, event.target.value)} />
      </Field>
    );
  }
  return (
    <>
      <section className={checkoutCardClass} aria-labelledby="recipient-heading">
        <h3 id="recipient-heading" className={`${checkoutSectionTitleClass} mb-[9px]`}><UserRound size={20} aria-hidden="true" />اطلاعات گیرنده</h3>
        <p className="mb-4 text-label text-muted-foreground">{signedIn ? "سفارش به حساب آزمایشی شما اضافه می‌شود. اطلاعات ساختگی وارد کنید." : "خرید به‌صورت مهمان انجام می‌شود. برای این سفارش آزمایشی، اطلاعات ساختگی وارد کنید."}</p>
        <div className={`${checkoutFieldsClass} sm:grid-cols-2`}>{recipientFields.map(text)}</div>
      </section>
      <AddressFormFields form={form} errors={errors} onChange={onChange} />
      <fieldset className={`${checkoutCardClass} grid gap-[9px]`} aria-labelledby="shipping-method-heading" aria-describedby={shippingError ? `${prefix}-shipping-error` : undefined}>
        <h3 id="shipping-method-heading" className={`${checkoutSectionTitleClass} mb-px`}><Truck size={20} aria-hidden="true" />روش ارسال</h3>
        {methods.length === 0 && <p className="text-label text-muted-foreground">برای دیدن روش‌های ارسال آزمایشی، استان و شهر را انتخاب کنید.</p>}
        {methods.map((method) => {
          const cost = shippingCharge(method, discountedSubtotal);
          return (
            <label key={method.id} className={checkoutOptionClass}>
              <input className={checkoutRadioClass} type="radio" name="shippingMethodId" value={method.id} checked={form.shippingMethodId === method.id}
                aria-describedby={shippingError ? `${prefix}-shipping-error` : undefined}
                onChange={() => onChange("shippingMethodId", method.id)} />
              <span className={checkoutOptionBodyClass}><strong>{method.title}</strong><span>{method.description} <span aria-hidden="true">·</span> {method.eta}</span></span>
              <strong className="col-start-2 text-label text-accent sm:col-auto">{cost === 0 ? "رایگان" : formatPrice(cost)}</strong>
            </label>
          );
        })}
        {shippingError && <p id={`${prefix}-shipping-error`} className="text-label text-error">{shippingError}</p>}
        {methods.length > 0 && <p className="text-caption text-muted-foreground">بازه‌ها و تعرفه‌های ارسال آزمایشی‌اند.</p>}
      </fieldset>
    </>
  );
}
