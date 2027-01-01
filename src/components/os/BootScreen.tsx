"use client";

import { useEffect } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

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
    <div className="flex h-dvh w-dvw items-center justify-center bg-[image:var(--os-wallpaper-lock)] bg-cover bg-center bg-no-repeat">
      <AiOutlineLoading3Quarters
        aria-hidden="true"
        className="h-8 w-8 animate-spin text-[var(--os-fg-muted)] reduce-motion:animate-none"
      />
    </div>
  );
}
