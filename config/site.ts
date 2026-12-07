import { catalogHref, catalogPath } from "@/features/products/catalog/query";

export const site = {
  title: "کایا | تیشرت و هودی با طراحی اختصاصی و مینیمال",
  description: "تیشرت‌ها و هودی‌های کایا با طرح‌های هنری اختصاصی، برای هر روز و هر داستان.",
  announcement: "ارسال رایگان برای سفارش‌های بالای ۲ میلیون تومان",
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
  { label: "مجموعه‌ها", href: homeSection("collections") },
  { label: "درباره کایا", href: homeSection("about") },
];

export const helpContent = {
  account: { title: "حساب کاربری", body: "در نسخه نمایشی فروشگاه، ورود و عضویت در دسترس نیست. سبد خرید و علاقه‌مندی‌ها در همین مرورگر حفظ می‌شوند." },
  size: { title: "راهنمای سایز", body: "برای انتخاب سایز، عرض سینه یکی از لباس‌های خود را در حالت صاف اندازه بگیرید. عرض‌های نمونه برای سایزهای کوچک تا خیلی بزرگ به‌ترتیب ۵۰، ۵۳، ۵۶ و ۵۹ سانتی‌متر است." },
  shipping: { title: "ارسال و بازگشت کالا", body: "در نسخه نمایشی سفارشی ارسال نمی‌شود. شرایط ارسال و بازگشت هنگام راه‌اندازی فروشگاه منتشر می‌شود." },
  faq: { title: "سوالات متداول", body: "در این نسخه می‌توانید محصولات را بررسی و به سبد اضافه کنید. سبد در مرورگر شما ذخیره می‌شود و سفارش یا پرداختی انجام نمی‌شود." },
  contact: { title: "ارتباط با ما", body: "راه‌های رسمی ارتباط با کایا هنگام راه‌اندازی فروشگاه منتشر می‌شوند." },
  social: { title: "شبکه‌های اجتماعی", body: "نشانی شبکه‌های اجتماعی کایا هنگام راه‌اندازی فروشگاه منتشر می‌شود." },
  policy: { title: "قوانین و حریم خصوصی", body: "تم، سبد خرید، علاقه‌مندی‌ها و شناسهٔ محصولاتی که دیده‌ای در مرورگر شما ذخیره می‌شوند. فرم نمایشی خبرنامه ایمیلی را ذخیره یا ارسال نمی‌کند." },
};

export type HelpTopic = keyof typeof helpContent;
