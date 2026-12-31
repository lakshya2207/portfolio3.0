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
      <div className="flex gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-2 w-2 animate-pulse rounded-full bg-[var(--os-fg-muted)] reduce-motion:animate-none"
            style={{ animationDelay: `${i * 200}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
