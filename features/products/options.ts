import type { Category, ColorId, ProductSize } from "./types";

export const sizes: readonly ProductSize[] = ["S", "M", "L", "XL"];

export const colors: Record<ColorId, { name: string; hex: string }> = {
  black: { name: "مشکی", hex: "#232221" },
  bone: { name: "سفید استخوانی", hex: "#e5ded2" },
  cream: { name: "کرم", hex: "#cdbda8" },
  olive: { name: "سبز زیتونی", hex: "#505644" },
  charcoal: { name: "خاکستری زغالی", hex: "#555351" },
};

export const categories: Record<Category["id"], Category> = {
  tees: { id: "tees", name: "تیشرت‌ها" },
  hoodies: { id: "hoodies", name: "هودی‌ها" },
};
