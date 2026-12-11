import { privacySections, legalDraft } from "@/features/policies/content";
import { helpMetadata } from "@/features/help-center/presentation";
import { PolicyLayout } from "@/features/policies/layout";

const title = "حریم خصوصی";
const description = "نحوهٔ استفاده از داده‌ها، ذخیرهٔ مرورگر و گزینه‌های حساب در نسخهٔ آزمایشی کایا.";
export const metadata = helpMetadata(title, description, true);

export default function Page() {
  return <PolicyLayout title={title} description={description} notice={legalDraft} sections={privacySections} />;
}
