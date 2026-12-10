import { Suspense } from "react";
import { AuthForm } from "@/features/auth/form";
import { AuthSkeleton } from "@/features/auth/shell";

export default function AuthPage() {
  return <Suspense fallback={<AuthSkeleton />}><AuthForm /></Suspense>;
}
