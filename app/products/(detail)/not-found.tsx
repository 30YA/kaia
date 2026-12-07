import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/ui/brand";
import { catalogHref } from "@/features/products/catalog/query";

export default function ProductNotFound() {
  return (
    <section className="shell grid min-h-[55vh] content-center justify-items-center gap-4 py-section text-center">
      <BrandMark className="w-16 text-accent" />
      <h1 className="text-heading">محصول موردنظر پیدا نشد.</h1>
      <Link href={catalogHref()} className="action action-primary" prefetch={false}>
        مشاهده محصولات <ArrowLeft size={17} aria-hidden="true" />
      </Link>
    </section>
  );
}
