import { catalogHref } from "../products/catalog/query";
import Image from "next/image";
import { ArrowLink } from "@/components/ui/primitives";
import { brandValues } from "./content";
import { Newsletter } from "./newsletter";

const editorialPanel = "grid overflow-clip rounded-panel bg-muted wide:grid-cols-2";
const editorialCopy = "self-center p-[clamp(24px,4.5vw,68px)]";
const eyebrow = "mb-2 flex items-center gap-[9px] text-label font-bold text-accent before:h-px before:w-6 before:bg-current";
const descriptionClass = "mt-3 max-w-[52ch] text-muted-foreground";

export function Editorial() {
  return (
    <>
      <section className="shell mt-section" aria-labelledby="promo-title">
        <div className={editorialPanel}>
          <div className="relative row-start-1 min-h-[180px] bg-footer wide:col-start-2 wide:min-h-[260px]"><Image className="object-[58%_64%]" src="/images/brand/hoodie.webp" alt="بافت هودی زیتونی با گلدوزی کایا" fill sizes="(max-width: 640px) 91vw, (max-width: 1440px) 55vw, 760px" /></div>
          <div className={editorialCopy}>
            <p className={eyebrow}>مجموعه تازه هودی‌ها</p>
            <h2 id="promo-title">سادگی، با یک لایه متفاوت.</h2>
            <p className={descriptionClass}>مجموعه جدید هودی‌های اختصاصی کایا.</p>
            <ArrowLink href={catalogHref({ category: ["hoodies"] })} className="action action-primary mt-4">مشاهده مجموعه</ArrowLink>
          </div>
        </div>
      </section>
      <section id="about" className="shell mt-section" aria-labelledby="about-title">
        <div className={editorialPanel}>
          <div className={editorialCopy}>
            <p className={eyebrow}>داستان کایا</p>
            <h2 id="about-title">هنر در لباس‌های روزمره</h2>
            <p className={descriptionClass}>کایا از یک ایده ساده شکل گرفت؛ اینکه لباس می‌تواند بوم کوچکی برای بیان شخصیت و داستان هر فرد باشد. ما طرح‌های مینیمال و اختصاصی را با راحتی روزمره ترکیب می‌کنیم.</p>
            <div className="mt-4"><ArrowLink href="#values">پارچه و طراحی در کایا</ArrowLink></div>
          </div>
          <div className="relative min-h-[200px] max-wide:row-start-1 wide:min-h-[240px]"><Image className="object-[50%_54%]" src="/images/brand/story.webp" alt="لباس‌های تاخورده با لیبل کایا روی میز چوبی" fill sizes="(max-width: 640px) 91vw, (max-width: 1440px) 48vw, 670px" /></div>
        </div>
        <ul id="values" className="mt-4 grid gap-card-gap wide:grid-cols-3" aria-label="ارزش‌های کایا">
          {brandValues.map(({ title, description, image }) => <li className="grid min-h-[92px] grid-cols-[minmax(66px,31%)_minmax(0,1fr)] items-center gap-3 overflow-clip rounded-panel bg-muted" key={title}>
            <div className="relative self-stretch"><Image src={image} alt="" fill sizes="128px" /></div>
            <div className="py-2 pe-[9px]"><h3 className="text-product">{title}</h3><p className="text-caption text-muted-foreground">{description}</p></div>
          </li>)}
        </ul>
      </section>
      <section className="mt-section bg-olive text-on-olive" aria-labelledby="newsletter-title">
        <div className="shell grid items-center gap-3.5 py-6 wide:grid-cols-[1.1fr_1fr] wide:gap-7 wide:py-8">
          <div>
            <h2 id="newsletter-title">از تازه‌های کایا باخبر شو.</h2>
            <p className="mt-[5px] text-label">از طرح‌های تازه، مجموعه‌ها و پیشنهادهای کایا باخبر شو.</p>
            <small id="newsletter-details" className="mt-1 block text-caption">فرم نمایشی است و اطلاعات به سرور ارسال نمی‌شود.</small>
          </div>
          <Newsletter />
        </div>
      </section>
    </>
  );
}
