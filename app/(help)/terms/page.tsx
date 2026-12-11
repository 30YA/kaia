import { termsSections, legalDraft } from "@/features/policies/content";
import { helpMetadata } from "@/features/help-center/presentation";
import { PolicyLayout } from "@/features/policies/layout";

const title = "شرایط استفاده";
const description = "ساختار پیش‌نویس شرایط استفاده از فروشگاه و خرید آزمایشی کایا.";
export const metadata = helpMetadata(title, description, true);

export default function Page() {
  return <PolicyLayout title={title} description={description} notice={legalDraft} sections={termsSections} />;
}
