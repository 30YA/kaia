import { freeShippingMinimumToman } from "../../config/commerce";

export const provinces = [
  { id: "tehran", title: "تهران", cities: [{ id: "tehran", title: "تهران" }, { id: "rey", title: "ری" }, { id: "pardis", title: "پردیس" }] },
  { id: "alborz", title: "البرز", cities: [{ id: "karaj", title: "کرج" }, { id: "fardis", title: "فردیس" }] },
  { id: "isfahan", title: "اصفهان", cities: [{ id: "isfahan", title: "اصفهان" }, { id: "kashan", title: "کاشان" }] },
  { id: "fars", title: "فارس", cities: [{ id: "shiraz", title: "شیراز" }, { id: "marvdasht", title: "مرودشت" }] },
  { id: "razavi", title: "خراسان رضوی", cities: [{ id: "mashhad", title: "مشهد" }, { id: "neyshabur", title: "نیشابور" }] },
];

export function getDestination(provinceId: string, cityId: string) {
  const province = provinces.find(({ id }) => id === provinceId);
  const city = province?.cities.find(({ id }) => id === cityId);
  return province && city ? { province, city } : undefined;
}

export const shippingMethods = [
  { id: "standard", title: "ارسال استاندارد", description: "تحویل عادی در مقصد", cost: 59_000, eta: "۳ تا ۵ روز کاری", supportsFreeShipping: true, tehranOnly: false },
  { id: "express", title: "ارسال سریع", description: "تحویل در بازهٔ کوتاه‌تر", cost: 99_000, eta: "۱ تا ۳ روز کاری", supportsFreeShipping: false, tehranOnly: false },
  { id: "tehran-special", title: "ارسال ویژه تهران", description: "ویژهٔ مقصد شهر تهران", cost: 149_000, eta: "۱ روز کاری", supportsFreeShipping: false, tehranOnly: true },
] as const;

export type ShippingMethod = (typeof shippingMethods)[number];

export function availableShipping(provinceId: string, cityId: string) {
  if (!getDestination(provinceId, cityId)) return [];
  return shippingMethods.filter((method) => !method.tehranOnly || (provinceId === "tehran" && cityId === "tehran"));
}

export function shippingCharge(method: ShippingMethod, discountedSubtotal: number) {
  return method.supportsFreeShipping && discountedSubtotal >= freeShippingMinimumToman ? 0 : method.cost;
}
