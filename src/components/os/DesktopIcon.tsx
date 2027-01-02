"use client";

import { useState } from "react";
import type { AppDefinition } from "@/lib/os/registry";

export function DesktopIcon({
  app,
  onOpen,
}: {
  app: AppDefinition;
  onOpen: () => void;
}) {
  const [selected, setSelected] = useState(false);

  return (
    <button
      type="button"
      className="flex h-24 w-20 flex-col items-center gap-1 rounded p-1 text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)]"
      style={{
        backgroundColor: selected
          ? "color-mix(in srgb, var(--os-selection) var(--os-selection-alpha), transparent)"
          : "transparent",
      }}
      onPointerUp={(e) => {
        // Touch/pen: a single tap opens the app (WM-4).
        if (e.pointerType !== "mouse") onOpen();
        else setSelected(true);
      }}
      onDoubleClick={onOpen}
      onBlur={() => setSelected(false)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      aria-label={`Open ${app.title}`}
    >
      <span
        aria-hidden="true"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded bg-[var(--os-surface)]/55 text-2xl shadow-sm ring-1 ring-black/5 backdrop-blur-sm"
      >
        {app.icon}
      </span>
      <span className="line-clamp-2 text-xs leading-tight text-white [text-shadow:0_1px_2px_rgb(0_0_0_/_0.35)]">
        {app.title}
      </span>
    </button>
  );
}
