"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import { FaArrowLeft, FaWindows } from "react-icons/fa";
import { getApp, getDesktopApps, LAZY_APP_COMPONENTS } from "@/lib/os/registry";
import { useWindowStore } from "@/lib/os/window-store";
import { AppErrorBoundary } from "@/components/os/ErrorBoundary";
import { StartMenu } from "@/components/os/StartMenu";
import { playClick } from "@/lib/os/sound";

function AppSkeleton() {
  return (
    <div className="reduce-motion:animate-none h-full w-full animate-pulse bg-[var(--os-surface-2)]" />
  );
}

export function MobileShell() {
  const windows = useWindowStore((s) => s.windows);
  const open = useWindowStore((s) => s.open);
  const minimise = useWindowStore((s) => s.minimise);
  const topWindowId = useWindowStore((s) => s.topWindowId());

  const apps = getDesktopApps();
  const dockApps = apps.slice(0, 4);
  const [startOpen, setStartOpen] = useState(false);
  const dockRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!startOpen) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setStartOpen(false);
    }
    function onPointerDown(e: PointerEvent) {
      if (!dockRef.current?.contains(e.target as Node)) {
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

  const current = topWindowId ? windows[topWindowId] : null;
  const currentApp = current ? getApp(current.appId) : null;
  const LazyApp = currentApp ? LAZY_APP_COMPONENTS[currentApp.id] : undefined;

  if (current && currentApp && LazyApp) {
    return (
      <main className="flex h-dvh w-dvw flex-col bg-[image:var(--os-wallpaper-home)] bg-cover bg-center bg-no-repeat">
        <div className="flex h-12 shrink-0 items-center gap-1 border-b border-[var(--os-border)] bg-[var(--os-surface)]/80 px-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => minimise(current.id)}
            aria-label="Back to home"
            className="flex h-11 min-w-11 items-center justify-center gap-1.5 bg-black/5 px-3 text-sm text-[var(--os-fg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)]"
          >
            <FaArrowLeft aria-hidden="true" />
            Back
          </button>
          <span className="truncate text-sm font-medium text-[var(--os-fg)]">
            <span aria-hidden="true">{currentApp.icon}</span> {currentApp.title}
          </span>
        </div>
        <div
          className="flex-1 overflow-auto bg-[var(--os-surface)]"
          style={{ touchAction: "pan-y" }}
        >
          <AppErrorBoundary appTitle={currentApp.title}>
            <Suspense fallback={<AppSkeleton />}>
              <LazyApp windowId={current.id} />
            </Suspense>
          </AppErrorBoundary>
        </div>
      </main>
    );
  }

  return (
    <main className="relative flex h-dvh w-dvw flex-col bg-[image:var(--os-wallpaper-home)] bg-cover bg-center bg-no-repeat">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-black/35 backdrop-blur-sm"
      />
      <div className="relative z-10 grid flex-1 grid-cols-4 content-start gap-3 overflow-y-auto p-4">
        {apps.map((app) => (
          <button
            key={app.id}
            type="button"
            onClick={() => open(app.id)}
            className="flex min-h-11 flex-col items-center gap-1 rounded p-2 text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)]"
          >
            <span
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded bg-[var(--os-surface)]/55 text-2xl shadow-sm ring-1 ring-black/5 backdrop-blur-sm"
            >
              {app.icon}
            </span>
            <span className="line-clamp-2 text-[11px] text-white [text-shadow:0_1px_2px_rgb(0_0_0_/_0.35)]">
              {app.title}
            </span>
          </button>
        ))}
      </div>
      <div
        ref={dockRef}
        className="relative z-10 flex h-16 shrink-0 items-center justify-around border-t border-[var(--os-border)] bg-[var(--os-surface)]/80 backdrop-blur-md"
      >
        {startOpen && (
          <StartMenu
            onClose={() => setStartOpen(false)}
            anchorClassName="bottom-20 left-2"
          />
        )}
        <button
          type="button"
          onClick={() => {
            playClick();
            setStartOpen((v) => !v);
          }}
          aria-label="Start"
          aria-haspopup="menu"
          aria-expanded={startOpen}
          className={`flex h-11 w-11 items-center justify-center rounded text-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)] ${
            startOpen ? "bg-[var(--os-accent)] text-[var(--os-accent-fg)]" : ""
          }`}
        >
          <FaWindows
            aria-hidden="true"
            className={`h-5 w-5 ${startOpen ? "" : "text-[var(--os-accent)]"}`}
          />
        </button>
        {dockApps.map((app) => (
          <button
            key={app.id}
            type="button"
            onClick={() => open(app.id)}
            aria-label={`Open ${app.title}`}
            className="flex h-11 w-11 items-center justify-center rounded text-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)]"
          >
            <span aria-hidden="true">{app.icon}</span>
          </button>
        ))}
      </div>
    </main>
  );
}
