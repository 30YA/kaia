"use client";

import { CircleAlert } from "lucide-react";
import { AccountEmpty } from "@/features/account/ui";

export default function AccountError({ reset }: { reset: () => void }) {
  return <AccountEmpty title="بارگذاری این بخش ممکن نشد." icon={<CircleAlert size={28} />} action={<button className="action action-primary" onClick={reset}>تلاش دوباره</button>}>
    دوباره تلاش کن.
  </AccountEmpty>;
}
