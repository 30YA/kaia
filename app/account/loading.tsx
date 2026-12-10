import { AuthSkeleton } from "@/features/auth/shell";

export default function AccountLoading() {
  return <div className="shell grid min-h-[55vh] content-center py-[26px]"><AuthSkeleton className="w-full max-w-[420px] justify-self-center" /></div>;
}
