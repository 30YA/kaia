import { emptyShippingForm, normalizeShippingForm, updateShippingField, validateShipping, type ShippingForm } from "../checkout/model";
import { demoAccounts } from "../auth/repository";

export type AddressDraft = Pick<ShippingForm, "firstName" | "lastName" | "provinceId" | "cityId" | "addressLine" | "postalCode" | "buildingNumber" | "unitNumber"> & { label: string };
export type SavedAddress = AddressDraft & { id: string; userId: string; isDefault: boolean; createdAt: number; isMock: true };

export const emptyAddress: AddressDraft = {
  label: "", firstName: "", lastName: "", provinceId: "", cityId: "", addressLine: "", postalCode: "", buildingNumber: "", unitNumber: "",
};

const sample: SavedAddress = {
  id: "sample-home", userId: demoAccounts[0].id, label: "خانهٔ نمونه", firstName: "همراه", lastName: "آزمایشی کایا",
  provinceId: "tehran", cityId: "tehran", addressLine: "خیابان نمونه، کوچهٔ کایا", postalCode: "0000000000",
  buildingNumber: "12", unitNumber: "2", isDefault: true, isMock: true, createdAt: Date.parse("2026-11-20T08:00:00Z"),
};

export function getAddresses(userId: string, sessionAddresses?: readonly SavedAddress[]) {
  return (sessionAddresses ?? [sample]).filter((address) => address.userId === userId);
}

export function validateAddress(draft: AddressDraft) {
  const { phoneNumber: _phone, shippingMethodId: _shipping, ...errors } = validateShipping({ ...emptyShippingForm, ...draft });
  void _phone;
  void _shipping;
  return { ...errors, ...(!draft.label.trim() || draft.label.trim().length > 40 ? { label: "عنوان آدرس را بین ۱ تا ۴۰ نویسه وارد کن." } : {}) };
}

export function setDefaultAddress(addresses: readonly SavedAddress[], userId: string, id: string) {
  const owned = getAddresses(userId, addresses);
  return owned.some((address) => address.id === id) ? owned.map((address) => ({ ...address, isDefault: address.id === id })) : owned;
}

export function saveAddress(addresses: readonly SavedAddress[], userId: string, draft: AddressDraft, makeDefault: boolean, id?: string) {
  if (Object.keys(validateAddress(draft)).length) return undefined;
  const owned = getAddresses(userId, addresses);
  const existing = owned.find((address) => address.id === id);
  if (id && !existing) return undefined;
  const normalized = normalizeShippingForm({ ...emptyShippingForm, ...draft });
  const result: SavedAddress = {
    id: existing?.id ?? crypto.randomUUID(), userId, label: draft.label.trim(),
    firstName: normalized.firstName, lastName: normalized.lastName, provinceId: normalized.provinceId, cityId: normalized.cityId,
    addressLine: normalized.addressLine, postalCode: normalized.postalCode, buildingNumber: normalized.buildingNumber, unitNumber: normalized.unitNumber,
    isDefault: existing?.isDefault ?? !owned.length, createdAt: existing?.createdAt ?? Date.now(), isMock: true,
  };
  const next = existing ? owned.map((address) => address.id === id ? result : address) : [...owned, result];
  return makeDefault ? setDefaultAddress(next, userId, result.id) : next;
}

export function removeAddress(addresses: readonly SavedAddress[], userId: string, id: string) {
  const next = getAddresses(userId, addresses).filter((address) => address.id !== id);
  return next.length && !next.some(({ isDefault }) => isDefault) ? setDefaultAddress(next, userId, next[0].id) : next;
}

export function prefillAddress(form: ShippingForm, address: SavedAddress): ShippingForm {
  const destination = updateShippingField({ ...form, cityId: address.cityId }, "provinceId", address.provinceId);
  return { ...destination, firstName: address.firstName, lastName: address.lastName,
    addressLine: address.addressLine, postalCode: address.postalCode, buildingNumber: address.buildingNumber, unitNumber: address.unitNumber };
}
