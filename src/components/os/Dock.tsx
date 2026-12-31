"use client";

import { getDesktopApps } from "@/lib/os/registry";
import { useWindowStore } from "@/lib/os/window-store";

export function Dock() {
  const windows = useWindowStore((s) => s.windows);
  const open = useWindowStore((s) => s.open);
  const focus = useWindowStore((s) => s.focus);
  const minimise = useWindowStore((s) => s.minimise);
  const topWindowId = useWindowStore((s) => s.topWindowId());

  const apps = getDesktopApps();

  return (
    <div className="absolute inset-x-0 bottom-3 z-[1000] flex justify-center">
      <div className="flex items-end gap-1 rounded-2xl border border-[var(--os-border)] bg-[var(--os-surface)]/90 px-2 py-1.5 shadow-xl backdrop-blur-md">
        {apps.map((app) => {
          // Every app is a singleton (registry.ts), so its window id is
          // always its app id: a direct lookup, no scan needed.
          const win = windows[app.id];
          const active = !!win && win.mode !== "min" && win.id === topWindowId;
          return (
            <button
              key={app.id}
              type="button"
              onClick={() => {
                if (!win) {
                  open(app.id);
                } else if (active) {
                  minimise(win.id);
                } else {
                  focus(win.id);
                }
              }}
              aria-label={app.title}
              aria-pressed={!!win && win.mode !== "min"}
              className="flex flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-xl transition-transform hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)] reduce-motion:transition-none reduce-motion:hover:translate-y-0"
            >
              <span aria-hidden="true">{app.icon}</span>
              <span
                aria-hidden="true"
                className={`h-1 w-1 rounded-full ${win ? "bg-[var(--os-accent)]" : "bg-transparent"}`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
