"use client";

import { useSyncExternalStore } from "react";
import { getTheme, setTheme, subscribeToTheme, type Theme } from "@/lib/theme";

/** Reads the theme from <html class="dark">. The server snapshot is "light". */
export function useTheme(): { theme: Theme; setTheme: (theme: Theme) => void } {
  const theme = useSyncExternalStore(subscribeToTheme, getTheme, () => "light" as const);
  return { theme, setTheme };
}
