import type { EditorialCollection } from "./types";

// The catalog collection ID is also the editorial slug.
export const collectionData: readonly EditorialCollection[] = [
  {
    id: "nature",
    name: "مجموعه طبیعت",
    description: "کوهستان، جنگل و آرامش بیرون از شهر",
    image: { src: "/images/collections/nature.webp", alt: "مدل با هودی مشکی رو به کوهستان مه‌آلود" },
    hero: { src: "/images/brand/v2/alpine.webp", alt: "قله‌ای برفی در میان مه و درختان پاییزی" },
    tagline: "بازگشت به ریشه‌ها.",
    concept: "طرح‌هایی الهام‌گرفته از سکوت، آزادی و قدرت طبیعت.",
    story: {
      title: "خطی که از کوه شروع شد",
      paragraphs: [
        "خط‌الرأس از دور شبیه خطی ساده به نظر می‌رسد. در طرح‌های این مجموعه، همان خط در کنار سایه‌های جنگل و شاخه‌های ظریف، به نقش‌هایی برای لباس روزمره تبدیل شده است.",
        "زیتونی، زغالی و سفید استخوانی از رنگ‌هایی می‌آیند که کنار سنگ، درخت و برف می‌بینیم. هر رنگ بخشی از چشم‌انداز را با خود می‌آورد.",
      ],
      quote: "گاهی یک خط کافی است تا یک منظره به یادمان بیاید.",
      image: { src: "/images/brand/v2/trail.webp", alt: "نور گرم بین دره و قله‌های مه‌گرفته" },
    },
    lookbook: [
      { image: { src: "/images/products/detail/forest-mountain.webp", alt: "مدل با هودی جنگل در برابر کوهستان" }, caption: "نقش جنگل در چشم‌انداز کوهستان", productId: "forest" },
      { image: { src: "/images/products/detail/forest-fabric.webp", alt: "نمای نزدیک از چین و دوخت هودی جنگل" }, caption: "بافت و جزئیات هودی جنگل", productId: "forest" },
      { image: { src: "/images/products/v2/mountain.webp", alt: "مدل با تیشرت استخوانی کوهستان" }, caption: "خط افق و سایه‌های سنگی", productId: "mountain" },
    ],
    featured: true,
  },
  {
    id: "art",
    name: "مجموعه هنر",
    description: "خط، فرم و برداشت‌هایی از هنر کلاسیک",
    image: { src: "/images/collections/art.webp", alt: "مدل با تیشرت کرم و طراحی خطی چهره کنار دیوار بتنی" },
    hero: { src: "/images/collections/art.webp", alt: "نور و سایه روی تیشرت کرم با چهرهٔ خطی" },
    heroFocus: "35% 36%",
    tagline: "وقتی لباس به بوم تبدیل می‌شود.",
    concept: "چهره‌ها، حرکت قلم و فرم‌های آشنا روی بوم زندگی روزمره.",
    story: {
      title: "جایی برای خط و فضای خالی",
      paragraphs: [
        "یک چهره با چند خط، موجی در حرکت یا بخشی از یک تندیس می‌تواند نقطهٔ شروع یک طرح باشد. فاصلهٔ میان این نشانه‌ها به چشم فرصت می‌دهد خودش میان آن‌ها رابطه پیدا کند.",
        "زمینه‌های کرم و زغالی دو حال‌وهوای متفاوت به یک خط می‌دهند. در این مجموعه، سادگی زمینه به فرم اصلی اجازهٔ دیده‌شدن می‌دهد.",
      ],
      image: { src: "/images/products/v2/silence.webp", alt: "مدل با تیشرت زغالی سکوت با طرح خطی چهره" },
    },
    lookbook: [
      { image: { src: "/images/products/v2/apollo.webp", alt: "تیشرت کرم با نقش گرافیکی آپولو" }, caption: "برداشتی گرافیکی از یک فرم کلاسیک", productId: "apollo" },
      { image: { src: "/images/products/v2/koi.webp", alt: "تیشرت کرم با نقش دو ماهی مرکبی" }, caption: "حرکت مرکب در طرح ماهی کوی", productId: "koi" },
    ],
  },
  {
    id: "cosmos",
    name: "مجموعه کیهان",
    description: "طرح‌هایی از مدار، ماه و ستاره‌ها",
    image: { src: "/images/collections/cosmos.webp", alt: "مدل با هودی زیتونی و طرح سیارهٔ حلقه‌دار" },
    hero: { src: "/images/collections/cosmos.webp", alt: "نقش سیاره و حلقه‌های روشن روی هودی زیتونی" },
    heroFocus: "34% 39%",
    tagline: "فراتر از آنچه می‌بینیم.",
    concept: "خطوط مدار، نور ماه و فاصله‌هایی که چشم را به دنبال خود می‌کشند.",
    story: {
      title: "نقطه‌ای روشن در یک زمینهٔ تیره",
      paragraphs: [
        "یک حلقه دور سیاره یا هلالی که از میان ابر می‌گذرد، با کمترین عناصر هم قابل تشخیص است. ریتم تکرار همین شکل‌ها از یک نقش کوچک، تصویری بازتر می‌سازد.",
        "زمینهٔ تیره به خطوط مدار جا می‌دهد تا مثل نشانه‌هایی دوردست دیده شوند. ترکیب را می‌شود از نزدیک دنبال کرد یا از دور به‌شکل یک فرم واحد دید.",
      ],
      image: { src: "/images/products/v2/orbit.webp", alt: "مدل با تیشرت مشکی و ردیفی از مدار سیاره‌ها" },
    },
    lookbook: [
      { image: { src: "/images/products/v2/moonrise.webp", alt: "نمای پشت تیشرت با تصویر ماه و ابرهای مرکبی" }, caption: "ماه در میان ابرهای مرکبی", productId: "moonrise" },
      { image: { src: "/images/products/v2/galaxy.webp", alt: "هودی مشکی کهکشان با چاپ سیارهٔ حلقه‌دار" }, caption: "حلقه‌های روشن روی زمینهٔ مشکی", productId: "galaxy" },
    ],
  },
];
