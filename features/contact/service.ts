import { isIranianMobile, normalizeDigits, normalizeMobile } from "../../lib/phone";

export const contactTopics = {
  products: "سوال درباره محصولات", sizing: "سوال درباره سایزبندی", purchase: "سوال درباره خرید",
  order: "پیگیری سفارش", shipping: "ارسال و تحویل", returns: "بازگشت و تعویض",
  feedback: "پیشنهاد و انتقاد", other: "سایر موارد",
} as const;
export type ContactInput = Record<"name" | "channel" | "topic" | "order" | "message", string>;
export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

export function validateContact(input: ContactInput): ContactErrors {
  const name = input.name.trim();
  const channel = normalizeDigits(input.channel.trim());
  const order = normalizeDigits(input.order.trim());
  const message = input.message.trim();
  const errors: ContactErrors = {};
  if (name.length < 2 || name.length > 60) errors.name = "نام نمایشی را بین ۲ تا ۶۰ نویسه وارد کن.";
  if (channel.length > 120 || !(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(channel) || isIranianMobile(normalizeMobile(channel)))) {
    errors.channel = "یک ایمیل نمونه یا شماره موبایل آزمایشی معتبر وارد کن.";
  }
  if (!Object.hasOwn(contactTopics, input.topic)) errors.topic = "موضوع پیام را انتخاب کن.";
  if (order && !/^(?:KA-)?[0-9A-F]{12}$/i.test(order)) errors.order = "شماره را مطابق رسید سفارش آزمایشی وارد کن.";
  if (!message || message.length > 2000) errors.message = "متن پیام را بین ۱ تا ۲۰۰۰ نویسه وارد کن.";
  return errors;
}

export function submitMockContact(input: ContactInput) {
  const errors = validateContact(input);
  return Object.keys(errors).length ? { ok: false as const, errors } : { ok: true as const };
}
