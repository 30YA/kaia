import type { CategoryId, ProductSize } from "../types";

export interface SizeGuide {
  fit: string;
  measurements: readonly {
    size: ProductSize;
    chest: number;
    length: number;
    shoulder: number;
    sleeve: number;
  }[];
}

export const sizeGuides: Record<CategoryId, SizeGuide> = {
  tees: {
    fit: "برای برش آزاد، اندازه‌های جدول را با تیشرتی که راحت می‌پوشی مقایسه کن.",
    measurements: [
      { size: "S", chest: 50, length: 67, shoulder: 44, sleeve: 20 },
      { size: "M", chest: 53, length: 70, shoulder: 46, sleeve: 21 },
      { size: "L", chest: 56, length: 73, shoulder: 48, sleeve: 22 },
      { size: "XL", chest: 59, length: 76, shoulder: 50, sleeve: 23 },
    ],
  },
  hoodies: {
    fit: "برای پوشیدن هودی روی یک لایهٔ دیگر، جدول را با هودی دلخواهت مقایسه کن.",
    measurements: [
      { size: "S", chest: 54, length: 66, shoulder: 51, sleeve: 58 },
      { size: "M", chest: 57, length: 69, shoulder: 54, sleeve: 60 },
      { size: "L", chest: 60, length: 72, shoulder: 57, sleeve: 62 },
      { size: "XL", chest: 63, length: 75, shoulder: 60, sleeve: 64 },
    ],
  },
};

export const sampleCare: Record<CategoryId, readonly string[]> = {
  tees: ["تیشرت را پشت‌ورو و با آب سرد بشوی.", "برای حفظ چاپ، از سفیدکننده استفاده نکن و لباس را در سایه خشک کن."],
  hoodies: ["هودی را پشت‌ورو و با آب سرد بشوی.", "پس از شست‌وشو هودی را روی سطح صاف پهن کن تا خشک شود."],
};
