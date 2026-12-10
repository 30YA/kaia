"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function StorefrontChrome({ children }: { children: ReactNode }) {
  return usePathname() === "/auth" ? null : children;
}
