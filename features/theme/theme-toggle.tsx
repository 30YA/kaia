"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { IconButton } from "@/components/ui/primitives";

const subscribe = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const isDark = resolvedTheme === "dark";

  return (
    <IconButton
      label="حالت تاریک"
      aria-pressed={mounted && isDark}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      <Sun className="dark:hidden" size={20} aria-hidden="true" />
      <Moon className="hidden dark:block" size={20} aria-hidden="true" />
    </IconButton>
  );
}
