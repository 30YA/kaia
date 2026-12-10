"use client";

import { MapPin, Plus } from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/modal";
import { formatDigits } from "@/lib/format";
import { AccountEmpty, AccountTitle, accountButton, accountCard, accountField } from "../account/ui";
import { useAuthSession } from "../auth/session-provider";
import { emptyShippingForm, updateShippingField } from "../checkout/model";
import { AddressFormFields } from "../checkout/shipping-form";
import { getDestination } from "../shipping/service";
import { emptyAddress, getAddresses, removeAddress, saveAddress, setDefaultAddress, validateAddress, type AddressDraft, type SavedAddress } from "./service";
import { useAddressSession } from "./store";

function AddressEditor({ address, close, save }: { address?: SavedAddress; close: () => void; save: (draft: AddressDraft, preferred: boolean) => boolean }) {
  const [draft, setDraft] = useState<AddressDraft>(address ?? emptyAddress);
  const [preferred, setPreferred] = useState(address?.isDefault ?? false);
  const [submitted, setSubmitted] = useState(false);
  const [failed, setFailed] = useState(false);
  const formId = useId();
  const errors = submitted ? validateAddress(draft) : {};

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const invalid = Object.keys(validateAddress(draft))[0];
    if (invalid) {
      const field = event.currentTarget.elements.namedItem(invalid);
      if (field instanceof HTMLElement) field.focus();
      return;
    }
    setFailed(!save(draft, preferred));
  }

  return <Modal title={address ? "ویرایش آدرس آزمایشی" : "افزودن آدرس آزمایشی"} mode="dialog" viewKey="address-editor" onClose={close}
    footer={<div className="flex flex-wrap gap-2"><button type="submit" form={formId} className="action action-primary">ذخیره آدرس</button><button type="button" className={accountButton} onClick={close}>انصراف</button></div>}>
    <form id={formId} onSubmit={submit} method="post" noValidate autoComplete="off" className="grid gap-3">
      <p className="text-label text-muted-foreground">فقط اطلاعات ساختگی وارد کن. تغییرها تا وقتی این صفحهٔ فروشگاه در تب باز است در حافظه می‌مانند.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {([["label", "عنوان آدرس", 40], ["firstName", "نام گیرندهٔ نمونه", 85], ["lastName", "نام خانوادگی گیرندهٔ نمونه", 85]] as const).map(([field, label, max]) =>
          <label key={field} className="grid content-start gap-1 text-label">{label}
            <input data-initial-focus={field === "label" ? true : undefined} name={field} value={draft[field]} required maxLength={max} className={accountField}
              aria-invalid={Boolean(errors[field])} aria-describedby={errors[field] ? `${formId}-${field}` : undefined}
              onChange={(event) => setDraft({ ...draft, [field]: event.target.value })} />
            {errors[field] && <span id={`${formId}-${field}`} className="text-caption text-error">{errors[field]}</span>}
          </label>)}
      </div>
      <AddressFormFields form={draft} errors={errors} compact onChange={(field, value) =>
        setDraft((current) => ({ ...current, ...updateShippingField({ ...emptyShippingForm, ...current }, field, value) }))} />
      <label className="flex min-h-touch items-center gap-2 text-label"><input type="checkbox" className="size-5 accent-accent" checked={preferred} disabled={address?.isDefault}
        onChange={(event) => setPreferred(event.target.checked)} />آدرس پیش‌فرض</label>
      {failed && <p role="alert" className="text-error">ذخیره آدرس ممکن نشد. دوباره تلاش کن.</p>}
    </form>
  </Modal>;
}

export function AddressesView() {
  const { auth } = useAuthSession();
  const stored = useAddressSession((state) => state.data);
  const [editor, setEditor] = useState<{ address?: SavedAddress }>();
  const [removing, setRemoving] = useState<SavedAddress>();
  const [message, setMessage] = useState("");
  const add = useRef<HTMLButtonElement>(null);
  const source = useRef<HTMLElement | null>(null);
  if (auth.status !== "authenticated") return null;
  const { user, session } = auth;
  const addresses = getAddresses(user.id, stored?.sessionId === session.sessionId ? stored.addresses : undefined);
  const change = (next: readonly SavedAddress[]) => useAddressSession.setState({ data: { sessionId: session.sessionId, addresses: next } });

  function close(focusAdd = false) {
    setEditor(undefined);
    setRemoving(undefined);
    requestAnimationFrame(() => (focusAdd ? add.current : source.current)?.focus({ preventScroll: true }));
  }
  const addAction = <button ref={add} type="button" className={addresses.length ? accountButton : "action action-primary"} aria-haspopup="dialog" onClick={(event) => {
    source.current = event.currentTarget;
    setEditor({});
  }}><Plus size={18} aria-hidden="true" />افزودن آدرس جدید</button>;

  return <>
    <AccountTitle title="آدرس‌های من">آدرس‌های نمونه را برای استفاده در پرداخت آزمایشی مدیریت کن.</AccountTitle>
    {addresses.length ? <div className="grid gap-3 sm:grid-cols-2">
      {addresses.map((address) => {
        const destination = getDestination(address.provinceId, address.cityId);
        return <article key={address.id} className={`${accountCard} grid content-start gap-2 text-label`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg"><MapPin size={19} className="shrink-0 text-accent" aria-hidden="true" />{address.label}</h2>
            {address.isDefault && <span className="rounded-full border border-control px-2 py-0.5 text-caption text-accent">پیش‌فرض</span>}
          </div>
          <strong>{address.firstName} {address.lastName}</strong>
          <p className="wrap-anywhere text-muted-foreground">{destination?.province.title}، {destination?.city.title}، {address.addressLine}، پلاک {formatDigits(address.buildingNumber)}{address.unitNumber && `، واحد ${formatDigits(address.unitNumber)}`}</p>
          <p className="text-muted-foreground">کد پستی نمونه · <bdi>{formatDigits(address.postalCode)}</bdi></p>
          <div className="mt-1 flex flex-wrap gap-2 border-t border-border pt-3">
            <button type="button" className={accountButton} aria-haspopup="dialog" onClick={(event) => { source.current = event.currentTarget; setEditor({ address }); }}>ویرایش</button>
            <button type="button" className={accountButton} aria-haspopup="dialog" onClick={(event) => { source.current = event.currentTarget; setRemoving(address); }}>حذف</button>
            {!address.isDefault && <button type="button" className={accountButton} onClick={() => {
              change(setDefaultAddress(addresses, user.id, address.id));
              setMessage("آدرس پیش‌فرض تغییر کرد.");
              requestAnimationFrame(() => add.current?.focus({ preventScroll: true }));
            }}>انتخاب پیش‌فرض</button>}
          </div>
        </article>;
      })}
      <div className="grid min-h-32 place-items-center rounded-panel border border-dashed border-control p-3">{addAction}</div>
    </div> : <AccountEmpty title="هنوز آدرسی اضافه نکردی." icon={<MapPin size={30} />} action={addAction}>برای کوتاه‌تر شدن فرایند پرداخت آزمایشی، یک نشانی نمونه اضافه کن.</AccountEmpty>}
    <p role="status" className="mt-2 text-label text-accent">{message}</p>
    {editor && <AddressEditor address={editor.address} close={() => close()} save={(draft, preferred) => {
      const next = saveAddress(addresses, user.id, draft, preferred, editor.address?.id);
      if (!next) return false;
      change(next);
      setMessage("آدرس آزمایشی ذخیره شد.");
      close(!editor.address);
      return true;
    }} />}
    {removing && <Modal title="آدرس آزمایشی حذف شود؟" mode="dialog" viewKey="remove-address" onClose={() => close()}
      footer={<div className="flex flex-wrap gap-2"><button className="action action-primary" onClick={() => {
        change(removeAddress(addresses, user.id, removing.id));
        setMessage("آدرس آزمایشی حذف شد.");
        close(true);
      }}>حذف آدرس</button><button data-initial-focus className={accountButton} onClick={() => close()}>انصراف</button></div>}>
      <p>«{removing.label}» از فهرست آدرس‌های این نشست حذف می‌شود.</p>
    </Modal>}
  </>;
}
