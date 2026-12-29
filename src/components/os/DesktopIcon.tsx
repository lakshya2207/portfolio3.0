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
      className="flex w-20 flex-col items-center gap-1 rounded-md p-2 text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)]"
      style={{
        backgroundColor: selected ? "var(--os-selection)" : "transparent",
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
      <span className="text-3xl" aria-hidden="true">
        {app.icon}
      </span>
      <span className="line-clamp-2 text-xs text-[var(--os-fg)]">
        {app.title}
      </span>
    </button>
  );
}
