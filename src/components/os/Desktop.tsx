"use client";

import { useEffect } from "react";
import { getDesktopApps } from "@/lib/os/registry";
import { useWindowStore } from "@/lib/os/window-store";
import { useNotificationStore } from "@/lib/os/notification-store";
import { DesktopIcon } from "@/components/os/DesktopIcon";
import { Window } from "@/components/os/Window";
import { Taskbar } from "@/components/os/Taskbar";
import { GalleryWidget } from "@/components/os/GalleryWidget";

const POSTCARD_NUDGE_DELAY_MS = 30_000;

export function Desktop() {
  const windows = useWindowStore((s) => s.windows);
  const open = useWindowStore((s) => s.open);
  const cycleFocus = useWindowStore((s) => s.cycleFocus);
  const topWindowId = useWindowStore((s) => s.topWindowId());
  const pushNotification = useNotificationStore((s) => s.push);

  const apps = getDesktopApps();

  useEffect(() => {
    if (!sessionStorage.getItem("lakshyaos:welcomed")) {
      open("welcome");
      sessionStorage.setItem("lakshyaos:welcomed", "1");
    }
  }, [open]);

  useEffect(() => {
    if (sessionStorage.getItem("lakshyaos:postcard-nudged")) return;
    const timer = setTimeout(() => {
      pushNotification({
        title: "Leave a postcard",
        body: "Draw something and say hi in the Visitors' Gallery.",
        onClickAppId: "gallery",
      });
      sessionStorage.setItem("lakshyaos:postcard-nudged", "1");
    }, POSTCARD_NUDGE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [pushNotification]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (!e.altKey || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) {
        return;
      }
      e.preventDefault();
      cycleFocus(e.key === "ArrowRight" ? 1 : -1);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [cycleFocus]);

  return (
    <main className="relative h-dvh w-dvw overflow-hidden bg-[image:var(--os-wallpaper)]">
      {/* Windows-style icon grid: fills top-to-bottom first, then wraps into
          a new column, instead of left-to-right rows. */}
      <div
        className="grid h-[calc(100dvh-48px)] grid-flow-col grid-rows-[repeat(auto-fill,6.5rem)] content-start justify-start gap-1 p-3"
      >
        {apps.map((app) => (
          <DesktopIcon key={app.id} app={app} onOpen={() => open(app.id)} />
        ))}
      </div>

      {Object.values(windows).map((win) => (
        <Window key={win.id} win={win} isTop={win.id === topWindowId} />
      ))}

      <GalleryWidget onOpen={() => open("gallery")} />

      <Taskbar />
    </main>
  );
}
