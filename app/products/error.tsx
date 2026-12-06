"use client";

import { CircleAlert } from "lucide-react";
import { EmptyState } from "@/components/ui/primitives";

export default function CatalogError({ retry }: { retry: () => void }) {
  return (
    <div className="shell grid min-h-[55vh] content-center justify-items-center pb-10">
      <EmptyState icon={<CircleAlert size={30} aria-hidden="true" />} title="مشکلی در نمایش محصولات به وجود آمده است.">
        برای بارگذاری دوباره، دکمهٔ زیر را بزن.
      </EmptyState>
      <button className="action action-primary" type="button" onClick={retry}>تلاش دوباره</button>
    </div>
  );
}
