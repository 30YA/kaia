import { catalogHref } from "../products/catalog/query";
import { Leaf, Layers3, ShieldCheck, Truck } from "lucide-react";

export const benefits = [
  { icon: Leaf, title: "کیفیت ممتاز", description: "پارچه نرم و بادوام" },
  { icon: Layers3, title: "طراحی اختصاصی", description: "طرح‌های هنری و مینیمال" },
  { icon: Truck, title: "ارسال سریع", description: "تحویل به سراسر کشور" },
  { icon: ShieldCheck, title: "خرید امن", description: "خرید مطمئن و آسان" },
];

export const categoryTiles = [
  { id: "tees", href: catalogHref({ category: ["tees"] }), label: "تیشرت‌ها", image: "/images/products/mountain.webp" },
  { id: "hoodies", href: catalogHref({ category: ["hoodies"] }), label: "هودی‌ها", image: "/images/products/forest.webp" },
  { id: "new", href: catalogHref({ sort: "newest" }), label: "تازه‌ها", image: "/images/brand/ridge.webp" },
  { id: "best", href: catalogHref({ sort: "best-selling" }), label: "پرفروش‌ها", image: "/images/brand/label.webp" },
];

export const brandValues = [
  { title: "انتخاب پارچه باکیفیت", description: "نرم، بادوام و مناسب پوست", image: "/images/brand/cotton.webp" },
  { title: "طراحی با دقت", description: "طرح‌های اختصاصی تا کوچک‌ترین جزئیات", image: "/images/brand/texture.webp" },
  { title: "ساخته‌شده برای هر روز", description: "برش راحت برای پوشیدن مداوم", image: "/images/products/mountain.webp" },
];
