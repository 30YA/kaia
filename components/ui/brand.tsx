import { homeSection } from "@/config/site";

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 130 34" fill="none" className={className}>
      <path d="M7 29V5m18 0L8 20m8-6 13 15m13 0L56 5l14 24M85 5v24m17 0 14-24 14 24"
        stroke="currentColor" strokeWidth="2.8" strokeLinecap="square" strokeLinejoin="miter" />
    </svg>
  );
}

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 70 30" fill="none" className={className}>
      <path d="m3 25 25-18 10 8L47 4l20 21M20 17l8-5 5 6m5-3 6 8m-7-8 9-6 10 10"
        stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <a className={`inline-flex min-h-touch items-center ${className}`} href={homeSection("top")}>
      <Wordmark className="w-[100px] wide:w-[124px]" />
      <span className="sr-only"><bdi lang="en">KAIA</bdi>، صفحه اصلی</span>
    </a>
  );
}
