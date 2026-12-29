"use client";

import { useEffect } from "react";

const BOOT_DURATION_MS = 1500;

export function BootScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, BOOT_DURATION_MS);
    // Any click, tap or key press skips the boot screen immediately.
    window.addEventListener("pointerdown", onDone);
    window.addEventListener("keydown", onDone);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", onDone);
      window.removeEventListener("keydown", onDone);
    };
  }, [onDone]);

  return (
    <div className="flex h-dvh w-dvw items-center justify-center bg-[image:var(--os-wallpaper)]">
      <span className="animate-pulse text-sm tracking-[0.3em] text-[var(--os-fg-muted)] motion-reduce:animate-none">
        LAKSHYAOS
      </span>
    </div>
  );
}
