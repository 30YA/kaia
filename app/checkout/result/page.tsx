import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderResult, ResultSkeleton } from "@/features/orders/result";

export const metadata: Metadata = {
  title: "نتیجه سفارش آزمایشی | کایا",
};

export default function ResultPage() {
  return <Suspense fallback={<ResultSkeleton />}><OrderResult /></Suspense>;
}
