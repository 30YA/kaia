import type { ProductImage } from "../products/types";

interface BrandContent {
  hero: { title: string; description: string; image: ProductImage; mobileImage: ProductImage };
  manifesto: { title: string; text: string };
  story: { title: string; paragraphs: readonly string[]; image: ProductImage };
  philosophy: readonly { title: string; text: string }[];
  process: { title: string; image: ProductImage; steps: readonly { title: string; text: string }[] };
  craftsmanship: { title: string; text: string; images: readonly [ProductImage, ProductImage, ProductImage] };
  values: readonly { title: string; text: string }[];
  invitation: { title: string; text: string; image: ProductImage };
}

// Proposed brand copy and a conceptual design process for the mock storefront.
export const brandContent: BrandContent = {
  hero: {
    title: "بیشتر از یک لباس،\nیک هویت.",
    description: "کایا، الهام‌گرفته از طبیعت و مسیرهایی که خودمان انتخاب می‌کنیم.",
    image: { src: "/images/hero/v2/campaign-1920.webp", alt: "مدل با هودی مشکی کایا در برابر قله‌ای برفی" },
    mobileImage: { src: "/images/hero/v2/campaign-mobile-800.webp", alt: "مدل با هودی مشکی کایا در برابر قله‌ای برفی" },
  },
  manifesto: {
    title: "سادگی، انتخاب ماست.",
    text: "به قدرت خطوط ساده، رنگ‌های طبیعی و جزئیاتی که بی‌صدا حرف می‌زنند باور داریم. کایا را برای کسانی تصور می‌کنیم که از دل انتخاب‌های روزمره، سبک خودشان را پیدا می‌کنند.",
  },
  story: {
    title: "داستان کایا",
    paragraphs: [
      "خط یک قله روی افق، سکوت جنگل یا نوری که از میان مه می‌گذرد، می‌توانند آغاز یک طرح باشند. کایا از همین لحظه‌های ساده و از میل به بیان هویت فردی الهام می‌گیرد.",
      "در طرح‌هایمان، حس آزادی، آرامش و قدرت طبیعت را در فرم‌هایی جست‌وجو می‌کنیم که به زندگی روزمره نزدیک‌اند. لباسی که هم روی یک مسیر تازه و هم در خیابانی آشنا، بخشی از روایت شخصی تو باشد.",
    ],
    image: { src: "/images/brand/v2/trail.webp", alt: "کوهنوردی روی خط‌الرأس رو به دره‌های مه‌گرفته در نور صبح" },
  },
  philosophy: [
    { title: "سادگی", text: "کمتر، اما با معنای بیشتر." },
    { title: "اصالت", text: "طراحی‌هایی که از هویت خودمان می‌آیند." },
    { title: "آزادی", text: "برای کسانی که مسیر خودشان را می‌سازند." },
  ],
  process: {
    title: "از یک ایده تا یک لباس.",
    image: { src: "/images/brand/story.webp", alt: "سه لباس تاخورده با رنگ‌های خنثی روی میز چوبی" },
    steps: [
      { title: "دیدن", text: "پیدا کردن یک خط، رنگ یا بافت در طبیعت و هنر." },
      { title: "طرح اولیه", text: "آزمودن چند ترکیب برای رسیدن به فرم اصلی." },
      { title: "رنگ و فرم", text: "کنار هم گذاشتن رنگ‌های آرام و تنظیم نسبت‌ها." },
      { title: "طرح روی لباس", text: "در نظر گرفتن جای نقش و خوانایی آن روی فرم لباس." },
      { title: "جزئیات آخر", text: "بازبینی فاصله‌ها، خط‌ها و تعادل طرح." },
    ],
  },
  craftsmanship: {
    title: "کیفیت، در جزئیات است.",
    text: "بافت، دوخت و جای نقش، هر کدام بخشی از تجربهٔ پوشیدن‌اند. از نزدیک به همان جزئیاتی نگاه کن که از دور تنها یک خط یا سایه به نظر می‌رسند.",
    images: [
      { src: "/images/brand/v2/stitch.webp", alt: "دوخت روی پارچهٔ زغالی و گلدوزی طرح قله" },
      { src: "/images/brand/label.webp", alt: "لیبل کایا روی بافت پارچهٔ گرم" },
      { src: "/images/products/detail/forest-fabric.webp", alt: "نمای نزدیک از چین و دوخت هودی زیتونی" },
    ],
  },
  values: [
    { title: "طبیعت در نگاه ما", text: "خطوط، سایه‌ها و رنگ‌هایی که از چشم‌اندازها به یاد می‌مانند." },
    { title: "طراحی آگاهانه", text: "هر فرم، رنگ و فاصله جایی در ترکیب دارد." },
    { title: "استقلال در انتخاب", text: "فضا برای ساختن سبک شخصی و دوباره پوشیدن آنچه دوست داری." },
  ],
  invitation: {
    title: "مسیر خودت رو پیدا کن.",
    text: "مجموعه‌های اختصاصی کایا رو کشف کن.",
    image: { src: "/images/brand/ridge.webp", alt: "خط‌الرأس‌های کوهستانی در میان مه روشن" },
  },
};
