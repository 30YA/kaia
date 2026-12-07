"use client";

import { ChevronDown, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { IconButton } from "@/components/ui/primitives";

const subscribe = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const isDark = resolvedTheme === "dark";

  return (
    <IconButton label="حالت تاریک" aria-pressed={mounted && isDark}
      onClick={() => setTheme(isDark ? "light" : "dark")}>
      <Sun className="dark:hidden" size={18} aria-hidden="true" />
      <Moon className="hidden dark:block" size={18} aria-hidden="true" />
    </IconButton>
  );
}

export function ThemePreferences({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  return (
    <label className={compact ? "relative grid size-touch place-items-center rounded-lg hover:bg-hover focus-within:outline-2 focus-within:outline-ring" : "flex items-center justify-between gap-3 text-label"}>
      <span className={compact ? "sr-only" : undefined}>تم نمایش</span>
      {compact && <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute" />}
      <select aria-label="تم نمایش" value={mounted ? theme ?? "dark" : "dark"} onChange={(event) => setTheme(event.target.value)}
        className={compact ? "absolute inset-0 w-full cursor-pointer opacity-0" : "min-h-touch rounded-lg border border-control bg-surface px-3 text-foreground"}>
        <option value="light">روشن</option>
        <option value="dark">تاریک</option>
        <option value="system">تنظیمات دستگاه</option>
      </select>
    </label>
  );
}
