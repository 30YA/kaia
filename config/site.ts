import { formatPrice } from "@/lib/format";
import { freeShippingMinimumToman } from "./commerce";
import { catalogHref, catalogPath } from "@/features/products/catalog/query";

export const site = {
  title: "کایا | تیشرت و هودی با طراحی اختصاصی و مینیمال",
  description: "تیشرت‌ها و هودی‌های کایا با طرح‌های هنری اختصاصی، برای هر روز و هر داستان.",
  announcement: `ارسال رایگان آزمایشی از ${formatPrice(freeShippingMinimumToman)} پس از تخفیف`,
};

// Native fragment navigation updates both :target and the browser history.
export function homeSection(id: string) {
  return `/#${id}`;
}

export const navigation = [
  { label: "خانه", href: homeSection("top") },
  { label: "محصولات", href: catalogPath },
  { label: "تیشرت‌ها", href: catalogHref({ category: ["tees"] }) },
  { label: "هودی‌ها", href: catalogHref({ category: ["hoodies"] }) },
  { label: "مجموعه‌ها", href: "/collections" },
  { label: "داستان کایا", href: "/about" },
  { label: "مجله", href: "/journal" },
  { label: "ارتباط با ما", href: "/contact" },
];
