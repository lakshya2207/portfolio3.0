"use client";

import { Suspense } from "react";
import { FaArrowLeft } from "react-icons/fa";
import { getApp, getDesktopApps, LAZY_APP_COMPONENTS } from "@/lib/os/registry";
import { useWindowStore } from "@/lib/os/window-store";
import { AppErrorBoundary } from "@/components/os/ErrorBoundary";

function AppSkeleton() {
  return (
    <div className="h-full w-full animate-pulse bg-[var(--os-surface-2)] reduce-motion:animate-none" />
  );
}

export function MobileShell() {
  const windows = useWindowStore((s) => s.windows);
  const open = useWindowStore((s) => s.open);
  const minimise = useWindowStore((s) => s.minimise);
  const topWindowId = useWindowStore((s) => s.topWindowId());

  const apps = getDesktopApps();
  const dockApps = apps.slice(0, 4);

  const current = topWindowId ? windows[topWindowId] : null;
  const currentApp = current ? getApp(current.appId) : null;
  const LazyApp = currentApp ? LAZY_APP_COMPONENTS[currentApp.id] : undefined;

  if (current && currentApp && LazyApp) {
    return (
      <main className="flex h-dvh w-dvw flex-col bg-[image:var(--os-wallpaper-home)] bg-cover bg-center bg-no-repeat">
        <div className="flex h-12 shrink-0 items-center gap-1 border-b border-[var(--os-border)] bg-[var(--os-surface)] px-1">
          <button
            type="button"
            onClick={() => minimise(current.id)}
            aria-label="Back to home"
            className="flex h-11 min-w-11 items-center justify-center gap-1.5 rounded bg-black/10 px-3 text-sm text-[var(--os-fg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)]"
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
    <main className="flex h-dvh w-dvw flex-col bg-[image:var(--os-wallpaper-home)] bg-cover bg-center bg-no-repeat">
      <div className="grid flex-1 grid-cols-4 content-start gap-3 overflow-y-auto p-4">
        {apps.map((app) => (
          <button
            key={app.id}
            type="button"
            onClick={() => open(app.id)}
            className="flex min-h-11 flex-col items-center gap-1 rounded p-2 text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)]"
          >
            <span className="text-2xl" aria-hidden="true">
              {app.icon}
            </span>
            <span className="line-clamp-2 text-[11px] text-white [text-shadow:0_1px_2px_rgb(0_0_0_/_0.35)]">
              {app.title}
            </span>
          </button>
        ))}
      </div>
      <div className="flex h-16 shrink-0 items-center justify-around border-t border-[var(--os-border)] bg-[var(--os-surface)]">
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
