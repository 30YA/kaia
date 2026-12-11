import { freeShippingMinimumToman } from "../../config/commerce";
import { formatPrice } from "../../lib/format";
import { normalizeDigits } from "../../lib/phone";
import { cleanSearchTerm, normalizePersian } from "../search/text";
import { shippingMethods } from "../shipping/service";
import { sampleCare } from "../products/detail/content";

export const helpCategories = [
  { id: "orders", title: "خرید و ثبت سفارش", description: "سبد خرید، تخفیف و پیگیری سفارش" },
  { id: "products", title: "محصولات و سایزبندی", description: "اندازه‌ها، رنگ و نگهداری پوشاک" },
  { id: "shipping", title: "ارسال و تحویل", description: "مقصدها، هزینه و روش‌های ارسال" },
  { id: "returns", title: "بازگشت و تعویض", description: "ثبت درخواست بررسی سفارش" },
  { id: "account", title: "حساب کاربری", description: "ورود، آدرس‌ها و علاقه‌مندی‌ها" },
  { id: "payment", title: "پرداخت", description: "وضعیت و نتیجهٔ پرداخت آزمایشی" },
] as const;
type Category = (typeof helpCategories)[number]["id"];
export type HelpLink = { href: string; label: string };
export const freeShippingText = `ارسال استاندارد برای سبدی که پس از تخفیف به ${formatPrice(freeShippingMinimumToman)} برسد رایگان است.`;
export const returnsDraft = "مدت، هزینه و شرایط رسمی بازگشت و تعویض هنوز تأیید نشده‌اند. نسخهٔ نهایی پیش از آغاز فروش واقعی منتشر می‌شود.";

type Faq = {
  slug: string;
  category: Category;
  question: string;
  answer: string;
  links: readonly HelpLink[];
  keywords: string;
  featured: boolean;
  status: "published" | "draft";
};
function entry(
  slug: string, category: Category, question: string, answer: string,
  href: string, label: string, keywords = "", featured = false,
): Faq {
  return { slug, category, question, answer, links: [{ href, label }], keywords, featured, status: "published" };
}

const questions: readonly Faq[] = [
  entry("place-order", "orders", "چطور محصول دلخواهم را سفارش بدهم؟", "در صفحهٔ محصول رنگ و سایز موجود را انتخاب کن، آن را به سبد اضافه کن و مراحل تکمیل سفارش آزمایشی را ادامه بده.", "/products", "مشاهدهٔ محصولات"),
  entry("guest-checkout", "orders", "برای خرید باید حساب کاربری داشته باشم؟", "ثبت سفارش آزمایشی به‌صورت مهمان هم ممکن است. برای دیدن تاریخچه و پیگیری در حساب، قبل از ثبت سفارش وارد شو.", "/auth", "ورود به حساب"),
  entry("edit-cart", "orders", "چطور سبد خریدم را تغییر بدهم؟", "می‌توانی تعداد، رنگ یا سایز موجود را تغییر بدهی یا کالا را از سبد حذف کنی. مبلغ با قیمت و موجودی فعلی دوباره محاسبه می‌شود.", "/cart", "سبد خرید"),
  entry("discount-code", "orders", "کد تخفیف را کجا وارد کنم؟", "در سبد خرید، کد را در قسمت تخفیف وارد و اعمال کن. هر سبد یک کد می‌پذیرد و اعتبار آن با تغییر سبد دوباره بررسی می‌شود.", "/cart", "سبد خرید", "کوپن تخفیف"),
  entry("track-order", "orders", "چطور وضعیت سفارشم را پیگیری کنم؟", "از سفارش‌های من، جزئیات سفارش ثبت‌شده با همان حساب را باز کن. برای سفارش مهمان، نتیجهٔ آزمایشی در مرورگر ثبت سفارش در دسترس است و رهگیری عمومی وجود ندارد.", "/account/orders", "سفارش‌های من", "پیگیری رهگیری", true),
  entry("choose-size", "products", "چطور سایز مناسب را انتخاب کنم؟", "اندازهٔ یک لباس راحت را در حالت صاف با جدول همان محصول مقایسه کن. جدول عمومی برای آشنایی با اندازه‌گیری است و اعداد آن نمونه‌اند.", "/size-guide", "راهنمای سایزبندی", "اندازه تیشرت هودی", true),
  entry("change-variant", "products", "رنگ و سایز محصول را چطور عوض کنم؟", "در صفحهٔ محصول از گزینه‌های رنگ و سایز استفاده کن. امکان افزودن به سبد پس از انتخاب یک ترکیب موجود فعال می‌شود.", "/products", "مشاهدهٔ محصولات"),
  entry("printed-care", "products", "چطور از لباس چاپ‌دار مراقبت کنم؟", sampleCare.tees.join(" "), "/products?category=tees", "مشاهدهٔ تیشرت‌ها"),
  entry("measure-garment", "products", "اندازه‌های جدول مربوط به بدن است یا لباس؟", "جدول اندازهٔ خود لباس روی سطح صاف را نشان می‌دهد. برای مقایسه، لباس مشابهی را که اندازه‌ات است روی سطح صاف اندازه بگیر.", "/size-guide", "روش اندازه‌گیری"),
  entry("free-shipping", "shipping", "ارسال رایگان چطور محاسبه می‌شود؟", freeShippingText, "/shipping", "راهنمای ارسال", String(freeShippingMinimumToman), true),
  entry("shipping-cost", "shipping", "هزینهٔ ارسال چه زمانی مشخص می‌شود؟", "پس از انتخاب استان، شهر و روش ارسال در تکمیل سفارش، هزینهٔ آزمایشی در خلاصهٔ سفارش نمایش داده می‌شود.", "/shipping", "هزینه و زمان ارسال", "کرایه"),
  entry("shipping-methods", "shipping", "چه روش‌هایی برای ارسال وجود دارد؟", `روش‌های آزمایشی عبارت‌اند از ${shippingMethods.map((method) => method.title).join("، ")}. روش ویژه تنها برای مقصد شهر تهران در دسترس است.`, "/shipping", "روش‌های ارسال"),
  entry("guest-tracking", "shipping", "اگر مهمان خرید کرده باشم، چطور راهنمایی بگیرم؟", "برای سؤال دربارهٔ سفارش مهمان می‌توانی از فرم عمومی استفاده کنی. ارسال و رهگیری واقعی در این محیط انجام نمی‌شود.", "/contact", "ارتباط با کایا"),
  entry("return-exchange", "returns", "آیا امکان بازگشت یا تعویض کالا هست؟", returnsDraft, "/returns", "راهنمای بازگشت و تعویض", "مرجوعی بازپرداخت", true),
  entry("return-request", "returns", "چطور درخواست بررسی تعویض ثبت کنم؟", "از جزئیات سفارش در حساب، فرم پشتیبانی را باز کن و دستهٔ بازگشت و تعویض را انتخاب کن. ثبت آزمایشی درخواست صرفاً برای بررسی جریان کار است.", "/account/support/new?category=returns", "ثبت درخواست پشتیبانی"),
  entry("sign-in", "account", "چطور وارد حساب کاربری شوم؟", "از صفحهٔ ورود، یک شمارهٔ نمونه را انتخاب کن و کد آزمایشی نمایش‌داده‌شده را وارد کن.", "/auth", "ورود آزمایشی"),
  entry("expired-code", "account", "اگر اعتبار کد تأیید تمام شود چه کنم؟", "پس از پایان زمان انتظار، از دکمهٔ دریافت مجدد کد استفاده کن و کد جدید را وارد کن.", "/auth", "ورود به حساب"),
  entry("change-address", "account", "چطور آدرس تحویل را تغییر بدهم؟", "پیش از ثبت سفارش، آدرس را در مرحلهٔ ارسال انتخاب یا وارد کن. برای مدیریت آدرس‌های نمونه می‌توانی به بخش آدرس‌های حساب بروی.", "/account/addresses", "آدرس‌های من"),
  entry("wishlist", "account", "چطور محصول را به علاقه‌مندی‌ها اضافه کنم؟", "با دکمهٔ نشان قلب روی محصول، آن را به علاقه‌مندی‌های همین مرورگر اضافه کن.", "/account/wishlist", "علاقه‌مندی‌ها"),
  entry("support-ticket", "account", "چطور درخواست پشتیبانی ثبت کنم؟", "در حساب آزمایشی، دسته و شرح درخواست را انتخاب و ثبت کن. درخواست‌های تازه و گفتگوها تا بارگذاری کامل صفحه یا پایان نشست در حافظه می‌مانند.", "/account/support/new", "ثبت درخواست"),
  entry("failed-payment", "payment", "اگر پرداخت ناموفق باشد چه کنم؟", "نتیجهٔ ناموفق را در صفحهٔ پرداخت ببین و دوباره تلاش کن. پرداخت ناموفق سفارش موفق ایجاد نمی‌کند.", "/checkout", "تکمیل سفارش"),
  entry("mock-payment", "payment", "آیا پرداخت فعلی واقعی است؟", "گزینه‌های موفق، ناموفق و انصراف در شبیه‌ساز هستند. برای امتحان هر نتیجه نیازی به ورود اطلاعات بانکی نیست.", "/checkout", "تکمیل سفارش آزمایشی"),
];

export type FaqQuery = { q: string; category?: Category };
export function parseFaqQuery(params: { q?: string | string[]; category?: string | string[] }): FaqQuery {
  const category = helpCategories.find(({ id }) => id === params.category)?.id;
  return { category, q: typeof params.q === "string" ? cleanSearchTerm(params.q) : "" };
}

export function faqHref(query: Partial<FaqQuery> = {}, slug?: string) {
  const params = new URLSearchParams();
  if (query.category) params.set("category", query.category);
  if (query.q) params.set("q", query.q);
  return `/faq${params.size ? `?${params}` : ""}${slug ? `#${slug}` : ""}`;
}

export function publishedFaq(entries = questions) {
  return entries.filter(({ status }) => status === "published");
}
export function findFaq(slug: string) {
  return publishedFaq().find((item) => item.slug === slug);
}

export function searchFaq({ q, category }: FaqQuery) {
  const tokens = q.split(/\s+/u).map(normalizeDigits).map(normalizePersian).filter(Boolean);
  return publishedFaq().filter((item) => {
    if (category && item.category !== category) return false;
    const label = helpCategories.find(({ id }) => id === item.category)?.title ?? "";
    const text = normalizePersian(normalizeDigits([item.question, item.answer, label, item.keywords].join(" ")));
    return tokens.every((token) => text.includes(token));
  });
}
