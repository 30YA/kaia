import type { Collection } from "../products/types";

export const collectionData: readonly Collection[] = [
  { id: "nature", name: "مجموعه طبیعت", description: "کوهستان، جنگل و آرامش بیرون از شهر", image: { src: "/images/collections/nature.webp", alt: "هودی مشکی با طرح کوهستان مقابل منظره کوه" } },
  { id: "art", name: "مجموعه هنر", description: "خط، فرم و برداشت‌هایی از هنر کلاسیک", image: { src: "/images/collections/art.webp", alt: "تیشرت کرم با طراحی خطی چهره" } },
  { id: "cosmos", name: "مجموعه کیهان", description: "طرح‌هایی از مدار، ماه و ستاره‌ها", image: { src: "/images/collections/cosmos.webp", alt: "هودی زیتونی با طرح سیاره حلقه‌دار" } },
];
