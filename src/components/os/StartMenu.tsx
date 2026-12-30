"use client";

import { useRef } from "react";
import { getDesktopApps } from "@/lib/os/registry";
import { useWindowStore } from "@/lib/os/window-store";

export function StartMenu({ onClose }: { onClose: () => void }) {
  const open = useWindowStore((s) => s.open);
  const menuRef = useRef<HTMLDivElement>(null);

  const apps = getDesktopApps();

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label="Start menu"
      className="absolute bottom-12 left-2 flex w-64 flex-col gap-1 rounded-lg border border-[var(--os-border)] bg-[var(--os-surface)] p-2 shadow-xl"
    >
      {apps.map((app) => (
        <button
          key={app.id}
          type="button"
          role="menuitem"
          onClick={() => {
            open(app.id);
            onClose();
          }}
          className="flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-[var(--os-fg)] hover:bg-[var(--os-surface-2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)]"
        >
          <span aria-hidden="true">{app.icon}</span>
          {app.title}
        </button>
      ))}
    </div>
  );
}
