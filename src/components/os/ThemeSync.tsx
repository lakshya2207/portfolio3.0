"use client";

import { useEffect } from "react";
import { useSettingsStore } from "@/lib/os/settings-store";

/**
 * Applies the settings store's theme/motion choices to <html> as
 * attributes/classes, so plain CSS (not React re-renders) drives colours.
 */
export function ThemeSync() {
  const theme = useSettingsStore((s) => s.theme);
  const colorScheme = useSettingsStore((s) => s.colorScheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    function apply() {
      const isDark =
        colorScheme === "dark" || (colorScheme === "system" && media.matches);
      root.classList.toggle("dark", isDark);
    }

    apply();
    if (colorScheme === "system") {
      media.addEventListener("change", apply);
      return () => media.removeEventListener("change", apply);
    }
  }, [colorScheme]);

  return null;
}
