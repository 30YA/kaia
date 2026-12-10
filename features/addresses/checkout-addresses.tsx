"use client";

import { MapPin } from "lucide-react";
import { useId } from "react";
import { accountField } from "../account/ui";
import { getDestination } from "../shipping/service";
import { checkoutCardClass } from "../checkout/styles";
import { getAddresses, type SavedAddress } from "./service";
import { useAddressSession } from "./store";

export function CheckoutAddresses({ userId, sessionId, selected, onSelect }: {
  userId: string; sessionId: string; selected: string; onSelect: (address?: SavedAddress) => void;
}) {
  const saved = useAddressSession((state) => state.data);
  const inputId = useId();
  const addresses = getAddresses(userId, saved?.sessionId === sessionId ? saved.addresses : undefined);
  const preferred = addresses.find(({ isDefault }) => isDefault);
  const destination = preferred && getDestination(preferred.provinceId, preferred.cityId);
  if (!addresses.length) return null;
  return <section className={`${checkoutCardClass} grid gap-2 text-label`}>
    <label htmlFor={inputId} className="flex items-center gap-2 font-bold"><MapPin size={19} aria-hidden="true" />انتخاب آدرس ذخیره‌شده</label>
    {preferred && <p className="wrap-anywhere text-muted-foreground">پیش‌فرض · {preferred.label} · {destination?.city.title}، {preferred.addressLine}</p>}
    <select id={inputId} className={accountField} value={selected} onChange={(event) => onSelect(addresses.find(({ id }) => id === event.target.value))}>
      <option value="">وارد کردن آدرس جدید</option>
      {addresses.map((address) => <option key={address.id} value={address.id}>{address.label}{address.isDefault ? " · پیش‌فرض" : ""}</option>)}
    </select>
  </section>;
}
