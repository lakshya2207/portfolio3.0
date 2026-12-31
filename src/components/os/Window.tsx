"use client";

import { Suspense } from "react";
import { Rnd } from "react-rnd";
import { useWindowStore, type WindowState } from "@/lib/os/window-store";
import { getApp, LAZY_APP_COMPONENTS } from "@/lib/os/registry";
import { AppErrorBoundary } from "@/components/os/ErrorBoundary";

function AppSkeleton() {
  return (
    <div className="h-full w-full animate-pulse bg-[var(--os-surface-2)] reduce-motion:animate-none" />
  );
}

// Full title-bar height and no corner rounding of their own, like real OS
// caption buttons: they're meant to span the strip edge to edge, with the
// close button's top-right corner clipped by the window's own rounded
// corner (via the Rnd root's overflow-hidden) rather than rounded itself.
const buttonClass =
  "flex h-full w-11 items-center justify-center text-base leading-none text-[var(--os-fg-muted)] hover:bg-[var(--os-surface)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline focus-visible:outline-[var(--os-accent)]";

const closeButtonClass =
  "flex h-full w-11 items-center justify-center text-base leading-none text-[var(--os-fg-muted)] hover:bg-red-500 hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline focus-visible:outline-[var(--os-accent)]";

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
      // react-rnd always merges its own `display: inline-block` into this
      // element's inline style, which (combined with its `position: absolute`)
      // the CSS spec "blockifies" to plain `display: block` — silently
      // defeating the `flex flex-col` classes below with no visible sign of
      // it, so the title bar never actually stayed put and tall content was
      // clipped with no way to scroll to it. An explicit style prop is the
      // one thing react-rnd lets win over its own default (confirmed in its
      // source: user `style` is spread last), so it has to be set here, not
      // just in className.
      // +100: keeps every window above floating desktop widgets like
      // GalleryWidget (z-10), even a freshly-opened window at the lowest
      // win.z, while staying below persistent chrome (Taskbar/TopBar/Dock/
      // StartMenu, all z-[1000]).
      style={{ zIndex: 100 + win.z, display: "flex", flexDirection: "column" }}
      className={`os-window-enter overflow-hidden rounded-lg border bg-[var(--os-surface)] ${
        isTop
          ? "border-[var(--os-accent)] shadow-xl"
          : "border-[var(--os-border)] shadow-md"
      }`}
      role="dialog"
      aria-label={app.title}
    >
      <div
        className={`os-window-titlebar flex h-9 shrink-0 cursor-grab items-center justify-between gap-2 border-b border-[var(--os-border)] pl-3 active:cursor-grabbing ${
          isTop ? "bg-[var(--os-surface-2)]" : "bg-[var(--os-surface)]"
        }`}
        onDoubleClick={() => toggleMaximise(win.id)}
      >
        <span
          className={`flex items-center gap-1.5 truncate text-sm font-medium ${
            isTop ? "text-[var(--os-fg)]" : "text-[var(--os-fg-muted)]"
          }`}
        >
          <span aria-hidden="true">{app.icon}</span> {app.title}
        </span>
        <div className="flex items-stretch self-stretch">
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
            className={closeButtonClass}
          >
            &times;
          </button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <AppErrorBoundary appTitle={app.title}>
          <Suspense fallback={<AppSkeleton />}>
            <LazyApp windowId={win.id} />
          </Suspense>
        </AppErrorBoundary>
      </div>
    </Rnd>
  );
}
