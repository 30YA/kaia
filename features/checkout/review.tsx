import { CreditCard, MapPin, UserRound } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { mockPaymentMethod } from "../payments/model";
import { getDestination, type ShippingMethod } from "../shipping/service";
import { cartTextActionClass } from "../cart/styles";
import { checkoutCardClass, checkoutFactsClass, checkoutOptionBodyClass, checkoutOptionClass, checkoutRadioClass, checkoutSectionTitleClass } from "./styles";
import { normalizeShippingForm, type ShippingForm } from "./model";

export function ReviewSections({ form, shipping, cost, payment, error, onPayment, onEdit }: {
  form: ShippingForm;
  shipping: ShippingMethod;
  cost: number;
  payment: string;
  error: boolean;
  onPayment: () => void;
  onEdit: () => void;
}) {
  const data = normalizeShippingForm(form);
  const destination = getDestination(data.provinceId, data.cityId);
  return (
    <>
      <section className={checkoutCardClass}>
        <div className="flex flex-wrap items-center justify-between gap-x-[9px]">
          <h3 className={checkoutSectionTitleClass}><UserRound size={20} aria-hidden="true" />اطلاعات گیرنده</h3>
          <button type="button" className={`${cartTextActionClass} underline underline-offset-4`} onClick={onEdit} aria-label="ویرایش اطلاعات گیرنده">ویرایش</button>
        </div>
        <dl className={checkoutFactsClass}>
          <div><dt>نام و نام خانوادگی</dt><dd>{data.firstName} {data.lastName}</dd></div>
          <div><dt>شماره موبایل</dt><dd><bdi dir="ltr">{data.phoneNumber}</bdi></dd></div>
          {data.email && <div><dt>ایمیل</dt><dd><bdi dir="ltr">{data.email}</bdi></dd></div>}
        </dl>
      </section>
      <section className={checkoutCardClass}>
        <div className="flex flex-wrap items-center justify-between gap-x-[9px]">
          <h3 className={checkoutSectionTitleClass}><MapPin size={20} aria-hidden="true" />آدرس و روش ارسال</h3>
          <button type="button" className={`${cartTextActionClass} underline underline-offset-4`} onClick={onEdit}>ویرایش اطلاعات ارسال</button>
        </div>
        <dl className={checkoutFactsClass}>
          <div><dt>مقصد</dt><dd>{destination?.province.title}، {destination?.city.title}، {data.addressLine}، پلاک {data.buildingNumber}{data.unitNumber && `، واحد ${data.unitNumber}`}</dd></div>
          <div><dt>کد پستی</dt><dd><bdi dir="ltr">{data.postalCode}</bdi></dd></div>
          <div><dt>روش ارسال</dt><dd>{shipping.title} · {cost === 0 ? "رایگان" : formatPrice(cost)}</dd></div>
          <div><dt>زمان تقریبی آزمایشی</dt><dd>{shipping.eta}</dd></div>
          {data.deliveryNotes && <div><dt>توضیحات ارسال</dt><dd>{data.deliveryNotes}</dd></div>}
        </dl>
      </section>
      <fieldset className={`${checkoutCardClass} grid gap-[9px]`} aria-labelledby="payment-heading">
        <h3 id="payment-heading" className={`${checkoutSectionTitleClass} mb-px`}><CreditCard size={20} aria-hidden="true" />روش پرداخت</h3>
        <label className={checkoutOptionClass}>
          <input className={checkoutRadioClass} type="radio" name="payment" checked={payment === mockPaymentMethod.id} onChange={onPayment}
            aria-describedby={error ? "checkout-payment-error" : undefined} />
          <span className={checkoutOptionBodyClass}><strong>{mockPaymentMethod.title}</strong><span>{mockPaymentMethod.description}</span></span>
        </label>
        {error && <p id="checkout-payment-error" className="text-label text-error">روش پرداخت آزمایشی را انتخاب کنید.</p>}
      </fieldset>
    </>
  );
}
