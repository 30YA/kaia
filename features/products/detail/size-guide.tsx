import { formatNumber } from "@/lib/format";
import type { SizeGuide } from "./content";

export function SizeGuideTable({ guide }: { guide: SizeGuide }) {
  return <>
    <p className="text-label text-muted-foreground">اعداد این جدول نمونه‌اند و برای راهنمایی در انتخاب سایز آزمایشی ارائه شده‌اند.</p>
    <p className="mt-2 text-label">لباس را روی سطح صاف پهن کن. عرض سینه را از زیر بغل تا زیر بغل و قد را از کنار یقه تا لبهٔ پایین بگیر.</p>
    <p className="mt-1 text-label">{guide.fit}</p>
    <table className="mt-4 w-full table-fixed border-collapse text-center text-caption sm:text-label">
      <caption className="caption-top pb-2 text-start font-bold text-accent">اندازه‌های لباس به سانتی‌متر</caption>
      <thead className="bg-muted">
        <tr>{["سایز", "عرض سینه", "قد لباس", "عرض سرشانه", "طول آستین"].map((label) =>
          <th key={label} scope="col" className="border-b border-control px-1 py-2">{label}</th>)}</tr>
      </thead>
      <tbody>
        {guide.measurements.map((row) => (
          <tr key={row.size} className="border-b border-border">
            <th scope="row" className="p-2"><bdi>{row.size}</bdi></th>
            {[row.chest, row.length, row.shoulder, row.sleeve].map((measure, index) => <td key={index} className="px-1 py-2">{formatNumber(measure)}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  </>;
}
