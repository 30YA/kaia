import { sizes } from "./options";
import type { Product } from "./types";

type ProductSeed = Omit<Product, "id" | "image" | "sizes" | "variants" | "isNew" | "isFeatured" | "isBestSeller"> & {
  featured?: boolean;
  bestSeller?: boolean;
  newest?: boolean;
  unavailable?: boolean;
  unavailableVariants?: readonly string[];
};

const forestGallery: Product["gallery"] = {
  olive: [
    { src: "/images/products/detail/forest-mountain.webp", alt: "طرح کاج و هلال ماه در پشت هودی زیتونی جنگل، در کوهستان مه‌آلود" },
    { src: "/images/products/detail/forest-front.webp", alt: "نمای جلو و جیب کانگورویی هودی زیتونی جنگل" },
    { src: "/images/products/v2/forest.webp", alt: "نمای پشت هودی زیتونی جنگل با چاپ کاج و هلال ماه" },
    { src: "/images/products/detail/forest-fabric.webp", alt: "نمای نزدیک بافت و دوخت هودی زیتونی جنگل" },
  ],
  black: [
    { src: "/images/products/detail/forest-black.webp", alt: "نمای پشت هودی مشکی جنگل با چاپ کاج و هلال ماه" },
  ],
};

const seeds: ProductSeed[] = [
  { slug: "moonrise", salesCount: 86, rating: 4.6, name: "تیشرت طلوع ماه", description: "ماه کامل و ابرهای مرکبی روی تیشرت آزاد نخی.", categoryId: "tees", collectionIds: ["nature", "cosmos"], priceToman: 790_000, colors: ["black", "bone"], createdAt: "2026-11-18", newest: true },
  { slug: "wave", salesCount: 214, rating: 4.9, name: "تیشرت موج", description: "موجی از خطوط مرکبی و خورشیدی خاکی روی پنبه نرم.", categoryId: "tees", collectionIds: ["nature", "art"], priceToman: 790_000, colors: ["cream", "black", "charcoal"], createdAt: "2026-10-14", featured: true, bestSeller: true },
  { slug: "mountain", salesCount: 102, rating: 4.8, name: "تیشرت کوهستان", description: "خط افق کوهستان و خورشید مسی، چاپ‌شده روی پنبه ضخیم با برش آزاد.", categoryId: "tees", collectionIds: ["nature"], priceToman: 890_000, colors: ["bone", "olive", "charcoal"], createdAt: "2026-11-21", newest: true },
  { slug: "apollo", salesCount: 167, rating: 4.7, name: "تیشرت آپولو", description: "برداشتی گرافیکی از مجسمه کلاسیک آپولو، با برش راحت.", categoryId: "tees", collectionIds: ["art"], priceToman: 890_000, colors: ["cream", "bone"], createdAt: "2026-09-10", bestSeller: true },
  { slug: "koi", salesCount: 132, rating: 4.8, name: "تیشرت ماهی کوی", description: "دو ماهی مرکبی روی پارچه نخی کرم با برش معمولی.", categoryId: "tees", collectionIds: ["art", "nature"], priceToman: 760_000, colors: ["cream", "charcoal"], createdAt: "2026-09-18", bestSeller: true },
  { slug: "orbit", salesCount: 108, rating: 4.7, name: "تیشرت مدار", description: "مدار سیاره‌ها با خطوط ظریف روی تیشرت آزاد مشکی.", categoryId: "tees", collectionIds: ["cosmos"], priceToman: 860_000, colors: ["black", "charcoal"], createdAt: "2026-11-07", featured: true },
  { slug: "silence", salesCount: 41, rating: 4.3, unavailable: true, name: "تیشرت سکوت", description: "یک چهره خطی با برش آزاد، روی پارچه زغالی نرم.", categoryId: "tees", collectionIds: ["art"], priceToman: 690_000, colors: ["charcoal", "cream"], createdAt: "2026-10-22" },
  { slug: "horizon", salesCount: 52, rating: 4.4, name: "تیشرت افق", description: "رد کم‌رنگ خورشید روی خط افق، بر پارچه نخی زیتونی.", categoryId: "tees", collectionIds: ["nature"], priceToman: 740_000, colors: ["olive", "black"], createdAt: "2026-11-28", newest: true },
  { slug: "forest", salesCount: 248, rating: 5, unavailableVariants: ["black-XL"], name: "هودی جنگل", description: "جنگلی آرام زیر هلال ماه، روی هودی پنبه‌ای ضخیم.", categoryId: "hoodies", collectionIds: ["nature"], priceToman: 1_590_000, colors: ["olive", "black", "bone"], createdAt: "2026-10-11", featured: true, bestSeller: true, gallery: forestGallery,
    detail: {
      note: "طرح پشت هودی از سکوت جنگل در شب و روشنایی کم‌رنگ هلال ماه الهام گرفته است.",
      specifications: [{ label: "پارچه", value: "پنبهٔ ضخیم" }, { label: "طرح", value: "چاپ کاج و هلال ماه در پشت" }, { label: "جیب", value: "کانگورویی" }],
      care: ["لباس را پشت‌ورو و با آب سرد بشوی.", "برای محافظت از طرح، اتو را مستقیم روی چاپ نگذار."],
    },
  },
  { slug: "alpine", salesCount: 198, rating: 4.8, name: "هودی کوهستان", description: "قله‌های مرکبی و طلوع مسی، روی هودی آزاد استخوانی.", categoryId: "hoodies", collectionIds: ["nature"], priceToman: 1_490_000, compareAtPriceToman: 1_690_000, colors: ["bone", "olive", "black"], createdAt: "2026-10-24", featured: true, bestSeller: true },
  { slug: "botanical", salesCount: 96, rating: 4.9, name: "هودی گیاه‌شناسی", description: "شاخه‌ای ظریف با چاپ هنری روی پارچه پنبه‌ای کرم.", categoryId: "hoodies", collectionIds: ["nature", "art"], priceToman: 1_690_000, colors: ["cream", "olive"], createdAt: "2026-11-25", newest: true },
  { slug: "galaxy", salesCount: 64, rating: 4.6, unavailableVariants: ["charcoal-S", "charcoal-M", "charcoal-L", "charcoal-XL"], name: "هودی کهکشان", description: "سیاره‌ای حلقه‌دار روی هودی مشکی با رویه نرم و کلاه آزاد.", categoryId: "hoodies", collectionIds: ["cosmos"], priceToman: 1_890_000, colors: ["black", "charcoal"], createdAt: "2026-11-30", newest: true },
];

export const productData: readonly Product[] = seeds.map(({ featured, bestSeller, newest, unavailable, unavailableVariants, ...seed }) => ({
  ...seed,
  id: seed.slug,
  image: { src: `/images/products/v2/${seed.slug}.webp`, alt: `${seed.name} با طرح چاپی کایا` },
  sizes,
  isFeatured: Boolean(featured),
  isBestSeller: Boolean(bestSeller),
  isNew: Boolean(newest),
  variants: seed.colors.flatMap((color, colorIndex) => sizes.map((size, sizeIndex) => ({
    id: `${seed.slug}-${color}-${size}`,
    sku: `KAIA-${seed.slug.toUpperCase()}-${color.toUpperCase()}-${size}`,
    color,
    size,
    ...(seed.slug === "forest" && color === "black" && size === "L" ? { price: { priceToman: 1_690_000 } } : {}),
    stock: unavailable || unavailableVariants?.includes(`${color}-${size}`) ? 0 : [3, 6, 8, 2][(sizeIndex + colorIndex) % sizes.length],
  }))),
}));
