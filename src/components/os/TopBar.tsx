"use client";

import { useEffect, useRef, useState } from "react";
import { useWindowStore } from "@/lib/os/window-store";
import { getApp } from "@/lib/os/registry";
import { StartMenu } from "@/components/os/StartMenu";
import { Tray } from "@/components/os/Taskbar";
import { playClick } from "@/lib/os/sound";
import { profile } from "@/content/profile";

export function TopBar() {
  const windows = useWindowStore((s) => s.windows);
  const topWindowId = useWindowStore((s) => s.topWindowId());
  const [menuOpen, setMenuOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  const topApp = topWindowId ? getApp(windows[topWindowId]?.appId ?? "") : undefined;

  useEffect(() => {
    if (!menuOpen) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    function onPointerDown(e: PointerEvent) {
      if (!barRef.current?.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen]);

  return (
    <div
      ref={barRef}
      className="absolute inset-x-0 top-0 z-[1000] flex h-8 items-center justify-between gap-2 border-b border-[var(--os-border)] bg-[var(--os-surface)]/80 px-3 shadow-sm backdrop-blur-md"
    >
      {menuOpen && (
        <StartMenu
          onClose={() => setMenuOpen(false)}
          anchorClassName="top-9 right-2"
        />
      )}
      <span className="flex min-w-0 items-center gap-1.5 truncate text-xs font-medium text-[var(--os-fg)]">
        {topApp ? (
          <>
            <span aria-hidden="true">{topApp.icon}</span> {topApp.title}
          </>
        ) : (
          "LakshyaOS"
        )}
      </span>

      <div className="flex shrink-0 items-center gap-3">
        <Tray />
        <button
          type="button"
          onClick={() => {
            playClick();
            setMenuOpen((v) => !v);
          }}
          aria-label="Start"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          className="shrink-0 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--os-accent)]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- see StartMenu.tsx */}
          <img
            src={profile.photo}
            alt=""
            width={24}
            height={24}
            className="h-6 w-6 rounded-full object-cover ring-1 ring-[var(--os-border)]"
          />
        </button>
      </div>
    </div>
  );
}
