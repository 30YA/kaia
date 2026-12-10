import { isIranianMobile, normalizeDigits } from "../../lib/phone";
import { isMoney, type CartItem, type PricingProduct } from "../cart/model";
import { isCheckoutReady, resolveCart, summarizeCart } from "../cart/pricing";
import { availableShipping, getDestination, provinces, shippingCharge } from "../shipping/service";

export interface Recipient {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
}

export interface ShippingAddress {
  provinceId: string;
  cityId: string;
  addressLine: string;
  postalCode: string;
  buildingNumber: string;
  unitNumber: string;
  deliveryNotes: string;
}

export type ShippingForm = Recipient & ShippingAddress & { shippingMethodId: string };

export const emptyShippingForm: ShippingForm = {
  firstName: "", lastName: "", phoneNumber: "", email: "",
  provinceId: "", cityId: "", addressLine: "", postalCode: "", buildingNumber: "", unitNumber: "", deliveryNotes: "",
  shippingMethodId: "",
};

export type ShippingField = keyof ShippingForm;
export type FieldErrors = Partial<Record<ShippingField, string>>;

export function updateShippingField(form: ShippingForm, field: ShippingField, value: string): ShippingForm {
  const next = { ...form, [field]: value };
  if (field !== "provinceId" && field !== "cityId") return next;
  if (!getDestination(next.provinceId, next.cityId)) next.cityId = "";
  if (!availableShipping(next.provinceId, next.cityId).some(({ id }) => id === next.shippingMethodId)) next.shippingMethodId = "";
  return next;
}

export function normalizeShippingForm(form: ShippingForm): ShippingForm {
  return {
    ...form,
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    phoneNumber: normalizeDigits(form.phoneNumber).trim(),
    email: form.email.trim(),
    addressLine: form.addressLine.trim(),
    postalCode: normalizeDigits(form.postalCode).trim(),
    buildingNumber: normalizeDigits(form.buildingNumber).trim(),
    unitNumber: normalizeDigits(form.unitNumber).trim(),
    deliveryNotes: form.deliveryNotes.trim(),
  };
}

export function validateShipping(form: ShippingForm): FieldErrors {
  const data = normalizeShippingForm(form);
  const errors: FieldErrors = {};
  if (!data.firstName) errors.firstName = "نام گیرنده را وارد کنید.";
  if (!data.lastName) errors.lastName = "نام خانوادگی گیرنده را وارد کنید.";
  if (!isIranianMobile(data.phoneNumber)) errors.phoneNumber = "شماره موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود.";
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = "نشانی ایمیل را بررسی کنید.";
  if (!provinces.some(({ id }) => id === data.provinceId)) errors.provinceId = "استان را انتخاب کنید.";
  if (!getDestination(data.provinceId, data.cityId)) errors.cityId = "شهر را از فهرست استان انتخاب کنید.";
  if (data.addressLine.length < 5) errors.addressLine = "آدرس کامل را وارد کنید.";
  if (!/^[0-9]{10}$/.test(data.postalCode)) errors.postalCode = "کد پستی باید ۱۰ رقم باشد.";
  if (!data.buildingNumber) errors.buildingNumber = "پلاک را وارد کنید.";
  if (!availableShipping(data.provinceId, data.cityId).some(({ id }) => id === data.shippingMethodId)) {
    errors.shippingMethodId = "یک روش ارسال برای مقصد انتخاب کنید.";
  }
  return errors;
}

export function checkoutQuote<P extends PricingProduct>(items: readonly CartItem[], products: readonly P[], couponCode: string | null, form: Pick<ShippingForm, "provinceId" | "cityId" | "shippingMethodId">, now = Date.now()) {
  const lines = resolveCart(items, products);
  const summary = summarizeCart(lines, couponCode, now);
  const method = availableShipping(form.provinceId, form.cityId).find(({ id }) => id === form.shippingMethodId);
  const cost = method ? shippingCharge(method, summary.discountedSubtotal) : null;
  const total = summary.discountedSubtotal + (cost ?? 0);
  const priceValid = summary.priceValid && isMoney(total);
  const ready = isCheckoutReady(summary) && priceValid && (summary.coupon.status === "none" || summary.coupon.status === "active");
  const fingerprint = JSON.stringify([
    lines.map(({ item, unitPrice, previousPrice }) => [item.productId, item.variantId, item.quantity, unitPrice, previousPrice]).sort(),
    couponCode, summary.couponDiscount, summary.discountedSubtotal, form.provinceId, form.cityId, method?.id, cost, total,
  ]);

  return { lines, method, ready, fingerprint, summary: {
    ...summary, priceValid, shippingCost: cost, shippingStatus: cost === null ? "pending" : cost === 0 ? "free" : "priced",
    estimatedTotal: priceValid ? total : 0,
  } as const };
}
