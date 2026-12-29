"use client";

import { Suspense } from "react";
import { Rnd } from "react-rnd";
import { useWindowStore, type WindowState } from "@/lib/os/window-store";
import { getApp, LAZY_APP_COMPONENTS } from "@/lib/os/registry";
import { AppErrorBoundary } from "@/components/os/ErrorBoundary";

function AppSkeleton() {
  return (
    <div className="h-full w-full animate-pulse bg-[var(--os-surface-2)] motion-reduce:animate-none" />
  );
}

const buttonClass =
  "flex h-5 w-5 items-center justify-center rounded text-xs leading-none text-[var(--os-fg-muted)] hover:bg-[var(--os-surface)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)]";

export function Window({ win, isTop }: { win: WindowState; isTop: boolean }) {
  const app = getApp(win.appId);
  const close = useWindowStore((s) => s.close);
  const focus = useWindowStore((s) => s.focus);
  const minimise = useWindowStore((s) => s.minimise);
  const toggleMaximise = useWindowStore((s) => s.toggleMaximise);
  const move = useWindowStore((s) => s.move);
  const resize = useWindowStore((s) => s.resize);

  const LazyApp = app ? LAZY_APP_COMPONENTS[app.id] : undefined;

  if (!app || !LazyApp || win.mode === "min") return null;

  return (
    <Rnd
      size={{ width: win.w, height: win.h }}
      position={{ x: win.x, y: win.y }}
      minWidth={app.minSize.width}
      minHeight={app.minSize.height}
      disableDragging={win.mode === "max"}
      enableResizing={win.mode !== "max"}
      style={{ zIndex: win.z }}
      onDragStop={(_, d) => move(win.id, d.x, d.y)}
      onResizeStop={(_event, _direction, ref, _delta, position) =>
        resize(
          win.id,
          ref.offsetWidth,
          ref.offsetHeight,
          position.x,
          position.y,
        )
      }
      onMouseDown={() => focus(win.id)}
      dragHandleClassName="os-window-titlebar"
      className={`flex flex-col overflow-hidden rounded-lg border bg-[var(--os-surface)] shadow-lg ${
        isTop ? "border-[var(--os-accent)]" : "border-[var(--os-border)]"
      }`}
      role="dialog"
      aria-label={app.title}
    >
      <div
        className="os-window-titlebar flex h-9 shrink-0 cursor-grab items-center justify-between gap-2 border-b border-[var(--os-border)] bg-[var(--os-surface-2)] px-3 active:cursor-grabbing"
        onDoubleClick={() => toggleMaximise(win.id)}
      >
        <span className="truncate text-xs font-medium text-[var(--os-fg)]">
          <span aria-hidden="true">{app.icon}</span> {app.title}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Minimise"
            onClick={() => minimise(win.id)}
            className={buttonClass}
          >
            &ndash;
          </button>
          <button
            type="button"
            aria-label={win.mode === "max" ? "Restore" : "Maximise"}
            onClick={() => toggleMaximise(win.id)}
            className={buttonClass}
          >
            &#9633;
          </button>
          <button
            type="button"
            aria-label="Close"
            onClick={() => close(win.id)}
            className={buttonClass}
          >
            &times;
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto">
        <AppErrorBoundary appTitle={app.title}>
          <Suspense fallback={<AppSkeleton />}>
            <LazyApp windowId={win.id} />
          </Suspense>
        </AppErrorBoundary>
      </div>
    </Rnd>
  );
}
