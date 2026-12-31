"use client";

import { useRef } from "react";
import { getDesktopApps } from "@/lib/os/registry";
import { useWindowStore } from "@/lib/os/window-store";
import { useSettingsStore } from "@/lib/os/settings-store";
import { profile } from "@/content/profile";

export function StartMenu({
  onClose,
  anchorClassName = "bottom-12 left-2",
}: {
  onClose: () => void;
  /** Positions the menu against its theme's launcher button. */
  anchorClassName?: string;
}) {
  const open = useWindowStore((s) => s.open);
  const closeAll = useWindowStore((s) => s.closeAll);
  const signOut = useSettingsStore((s) => s.signOut);
  const visitorName = useSettingsStore((s) => s.visitorName);
  const menuRef = useRef<HTMLDivElement>(null);

  const apps = getDesktopApps();

  function handleSignOut() {
    closeAll();
    signOut();
    onClose();
  }

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label="Start menu"
      className={`absolute flex w-72 flex-col overflow-hidden rounded-lg border border-[var(--os-border)] bg-[var(--os-surface)] shadow-2xl ${anchorClassName}`}
    >
      <div className="flex items-center gap-3 border-b border-[var(--os-border)] bg-[var(--os-surface-2)] px-4 py-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- a small,
            pre-sized local asset; next/image's optimizer needs sharp, which
            isn't available in this Cloudflare Workers build. */}
        <img
          src={profile.photo}
          alt={profile.name}
          width={36}
          height={36}
          className="h-9 w-9 rounded-full object-cover ring-1 ring-[var(--os-border)]"
        />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium text-[var(--os-fg)]">
            {profile.name}
          </span>
          <span className="truncate text-xs text-[var(--os-fg-muted)]">
            {visitorName ? `Visiting as ${visitorName}` : "Visitor"}
          </span>
        </div>
      </div>

      <div className="flex max-h-[60vh] flex-col gap-0.5 overflow-y-auto p-2">
        {apps.map((app) => (
          <button
            key={app.id}
            type="button"
            role="menuitem"
            onClick={() => {
              open(app.id);
              onClose();
            }}
            className="flex items-center gap-2.5 rounded px-3 py-2 text-left text-sm text-[var(--os-fg)] hover:bg-[var(--os-surface-2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)]"
          >
            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-[var(--os-surface-2)] text-sm"
            >
              {app.icon}
            </span>
            {app.title}
          </button>
        ))}
      </div>

      <div className="border-t border-[var(--os-border)] p-2">
        <button
          type="button"
          role="menuitem"
          onClick={handleSignOut}
          className="flex w-full items-center gap-2.5 rounded px-3 py-2 text-left text-sm text-[var(--os-fg)] hover:bg-red-500/10 hover:text-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)]"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-[var(--os-surface-2)] text-sm"
          >
            &#9211;
          </span>
          Sign out
        </button>
      </div>
    </div>
  );
}
