"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useWindowStore } from "@/lib/os/window-store";
import { getApp } from "@/lib/os/registry";
import { StartMenu } from "@/components/os/StartMenu";
import { useClock } from "@/lib/os/use-clock";
import { playClick } from "@/lib/os/sound";
import { FaWindows } from "react-icons/fa";
import { HiMagnifyingGlass } from "react-icons/hi2";

// The actual Windows logo, not an original glyph: an explicit, owner-
// authorised exception to AGENTS.md rule 7 for this one icon (see that
// rule's own note on this).
function StartGlyph({ inverted }: { inverted: boolean }) {
  return (
    <FaWindows
      aria-hidden="true"
      className={`h-4 w-4 shrink-0 ${inverted ? "text-[var(--os-accent-fg)]" : "text-[var(--os-accent)]"}`}
    />
  );
}

function WebSearch() {
  const [query, setQuery] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (q.length === 0) return;
    // A link out, not an embed: Google blocks framing its own results pages,
    // and the SRS forbids building a proxy around that (see browser/index.tsx).
    window.open(
      `https://www.google.com/search?q=${encodeURIComponent(q)}`,
      "_blank",
      "noopener,noreferrer",
    );
    setQuery("");
  }

  return (
    <form onSubmit={handleSubmit} className="flex shrink-0 items-center">
      <label htmlFor="taskbar-search" className="sr-only">
        Search the web
      </label>
      <div className="flex h-9 w-48 items-center gap-2 rounded-full bg-[var(--os-surface-2)] px-3.5">
        <HiMagnifyingGlass
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-[var(--os-fg-muted)]"
        />
        <input
          id="taskbar-search"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search"
          className="w-full min-w-0 bg-transparent text-sm text-[var(--os-fg)] placeholder:text-[var(--os-fg-muted)] focus:outline-none"
        />
      </div>
    </form>
  );
}

function formatDdMmYyyy(date: Date): string {
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  return `${dd} ${mm} ${date.getFullYear()}`;
}

export function Tray() {
  const now = useClock();

  return (
    <div className="flex shrink-0 flex-col items-end px-3 text-right leading-none text-[var(--os-fg)]">
      <span className="text-xs font-medium tabular-nums">
        {now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
      </span>
      <span className="text-[10px] text-[var(--os-fg-muted)] tabular-nums">
        {formatDdMmYyyy(now)}
      </span>
    </div>
  );
}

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
      className="absolute inset-x-0 bottom-0 z-[1000] flex h-12 items-center gap-1 border-t border-[var(--os-border)] bg-[var(--os-surface)]/90 px-2 shadow-[0_-2px_12px_rgba(0,0,0,0.08)] backdrop-blur-md"
    >
      {startOpen && <StartMenu onClose={() => setStartOpen(false)} />}
      <button
        type="button"
        onClick={() => {
          playClick();
          setStartOpen((v) => !v);
        }}
        aria-label="Start"
        aria-haspopup="menu"
        aria-expanded={startOpen}
        className={`flex shrink-0 items-center gap-2 rounded px-2.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)] ${
          startOpen
            ? "bg-[var(--os-accent)] text-[var(--os-accent-fg)]"
            : "text-[var(--os-fg)] hover:bg-[var(--os-surface-2)]"
        }`}
      >
        <StartGlyph inverted={startOpen} />
      </button>

      <div className="mx-1 h-6 w-px shrink-0 bg-[var(--os-border)]" />

      <WebSearch />

      <div className="mx-1 h-6 w-px shrink-0 bg-[var(--os-border)]" />

      <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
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
              className={`relative flex shrink-0 items-center gap-1.5 rounded px-2 py-1.5 text-xs font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)] ${
                active
                  ? "bg-[var(--os-surface-2)] text-[var(--os-fg)]"
                  : "text-[var(--os-fg-muted)] hover:bg-[var(--os-surface-2)]"
              }`}
            >
              <span aria-hidden="true">{app.icon}</span>
              <span className="max-w-24 truncate">{app.title}</span>
              <span
                aria-hidden="true"
                className={`absolute inset-x-2 -bottom-1.5 h-0.5 rounded-full transition-colors ${
                  active ? "bg-[var(--os-accent)]" : "bg-transparent"
                }`}
              />
            </button>
          );
        })}
      </div>

      <div className="mx-1 h-6 w-px shrink-0 bg-[var(--os-border)]" />
      <Tray />
    </div>
  );
}
