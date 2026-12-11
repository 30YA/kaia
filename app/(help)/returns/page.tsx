import { returnSections } from "@/features/policies/content";
import { returnsDraft } from "@/features/help-center/service";
import { helpMetadata } from "@/features/help-center/presentation";
import { PolicyLayout } from "@/features/policies/layout";

const title = "بازگشت و تعویض کالا";
const description = "راهنمای ثبت درخواست آزمایشی بررسی کالا و تعویض سایز.";
export const metadata = helpMetadata(title, description, true);

export default function Page() {
  return <PolicyLayout title={title} description={description} notice={returnsDraft} sections={returnSections} />;
}
