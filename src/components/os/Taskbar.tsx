"use client";

import { useEffect, useRef, useState } from "react";
import { useWindowStore } from "@/lib/os/window-store";
import { getApp } from "@/lib/os/registry";
import { StartMenu } from "@/components/os/StartMenu";

export function Taskbar() {
  const windows = useWindowStore((s) => s.windows);
  const focus = useWindowStore((s) => s.focus);
  const minimise = useWindowStore((s) => s.minimise);
  const topWindowId = useWindowStore((s) => s.topWindowId());
  const [startOpen, setStartOpen] = useState(false);
  const taskbarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!startOpen) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setStartOpen(false);
    }
    function onPointerDown(e: PointerEvent) {
      if (!taskbarRef.current?.contains(e.target as Node)) {
        setStartOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [startOpen]);

  const entries = Object.values(windows);

  return (
    <div
      ref={taskbarRef}
      className="absolute inset-x-0 bottom-0 z-[1000] flex h-12 items-center gap-2 border-t border-[var(--os-border)] bg-[var(--os-surface)] px-2"
    >
      {startOpen && <StartMenu onClose={() => setStartOpen(false)} />}
      <button
        type="button"
        onClick={() => setStartOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={startOpen}
        className="rounded-md px-3 py-1.5 text-sm font-medium text-[var(--os-fg)] hover:bg-[var(--os-surface-2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)]"
      >
        Start
      </button>
      <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
        {entries.map((win) => {
          const app = getApp(win.appId);
          if (!app) return null;
          const active = win.id === topWindowId && win.mode !== "min";
          return (
            <button
              key={win.id}
              type="button"
              onClick={() =>
                win.mode === "min"
                  ? focus(win.id)
                  : active
                    ? minimise(win.id)
                    : focus(win.id)
              }
              aria-pressed={active}
              className={`flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)] ${
                active
                  ? "bg-[var(--os-surface-2)] text-[var(--os-fg)]"
                  : "text-[var(--os-fg-muted)] hover:bg-[var(--os-surface-2)]"
              }`}
            >
              <span aria-hidden="true">{app.icon}</span>
              <span className="max-w-24 truncate">{app.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
