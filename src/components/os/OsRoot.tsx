"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useWindowStore } from "@/lib/os/window-store";
import { useSettingsStore } from "@/lib/os/settings-store";
import {
  useMediaQuery,
  MOBILE_BREAKPOINT_QUERY,
} from "@/lib/os/use-media-query";
import { BootScreen } from "@/components/os/BootScreen";
import { LockScreen } from "@/components/os/LockScreen";
import { Desktop } from "@/components/os/Desktop";
import { MobileShell } from "@/components/os/MobileShell";
import { Notifications } from "@/components/os/Notifications";

type Phase = "boot" | "lock" | "desktop";

export function OsRoot({ deepLinkAppId }: { deepLinkAppId?: string }) {
  const hasSignedIn = useSettingsStore((s) => s.hasSignedIn);
  const setSignedIn = useSettingsStore((s) => s.setSignedIn);
  const setVisitorName = useSettingsStore((s) => s.setVisitorName);
  const open = useWindowStore((s) => s.open);
  const topWindowId = useWindowStore((s) => s.topWindowId());
  const isMobile = useMediaQuery(MOBILE_BREAKPOINT_QUERY);
  const pathname = usePathname();

  // A deep link skips boot and the lock screen entirely (SRS 5.1). Both
  // branches here must agree with the server-rendered markup (deepLinkAppId
  // comes from the URL, so it's identical server- and client-side); the
  // sessionStorage/hasSignedIn check only happens client-side in an effect
  // below, to avoid a hydration mismatch.
  const [phase, setPhase] = useState<Phase>(() =>
    deepLinkAppId ? "desktop" : "boot",
  );

  useEffect(() => {
    if (deepLinkAppId) {
      sessionStorage.setItem("lakshyaos:booted", "1");
      if (!hasSignedIn) setSignedIn(true);
      open(deepLinkAppId);
      return;
    }
    if (sessionStorage.getItem("lakshyaos:booted")) {
      // Deliberate one-time correction once sessionStorage is readable
      // client-side, to skip boot/lock on a repeat visit this session
      // without a server/client hydration mismatch.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPhase(hasSignedIn ? "desktop" : "lock");
    }
    // Only run once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function finishBoot() {
    sessionStorage.setItem("lakshyaos:booted", "1");
    setPhase(hasSignedIn ? "desktop" : "lock");
  }

  function unlock(visitorName?: string) {
    setSignedIn(true);
    if (visitorName) {
      setVisitorName(visitorName);
      // Best-effort only: the owner wants to know who's stopped by, but
      // signing in never depends on this succeeding (same rule as the lock
      // screen's own "no network call to enter" comment).
      fetch("/api/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: visitorName }),
      }).catch(() => {});
    }
    setPhase("desktop");
  }

  // Sign-out flips hasSignedIn off from inside the desktop (Start menu); react
  // to it here so the visitor is dropped straight back to the lock screen.
  // Skipped for a deep link: on a first-ever visit, hasSignedIn is still
  // false when this effect's closure is captured (the mount effect above
  // calls setSignedIn(true), but that update lands in a later render, not
  // this one), so without this guard a fresh deep link would bounce straight
  // back to the lock screen instead of staying on the desktop.
  //
  // The reverse case below fixes a real bug: zustand's persist middleware
  // always rehydrates from localStorage asynchronously (one or more
  // microtask ticks, even though localStorage itself is synchronous — see
  // persist()'s `toThenable(...).then(...)` chain), so the mount effect
  // above can read a stale `hasSignedIn: false` on a same-session reload and
  // send an already-signed-in visitor to "lock". Once rehydration finishes a
  // moment later and `hasSignedIn` flips to its real, persisted `true`, this
  // effect re-fires and corrects "lock" back to "desktop" instead of leaving
  // the visitor stuck on the lock screen until they sign in again.
  useEffect(() => {
    if (deepLinkAppId) return;
    if (phase === "desktop" && !hasSignedIn) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPhase("lock");
    } else if (phase === "lock" && hasSignedIn) {
      setPhase("desktop");
    }
  }, [phase, hasSignedIn, deepLinkAppId]);

  // WM-7: the focused app's URL is kept in sync, cosmetically only (so the
  // address bar is bookmarkable/shareable). This deliberately bypasses
  // next/navigation's router: `/` and `/app/[id]` are two different page.tsx
  // files, so router.replace() between them unmounts and remounts this whole
  // client tree (every open window, mid-interaction state, CSS entrance
  // animations) — visible to a visitor as the desktop "refreshing" whenever
  // the last window closes. The raw History API changes the URL with zero
  // React re-render, which is all this sync ever needed to do.
  useEffect(() => {
    if (phase !== "desktop") return;
    const next = topWindowId ? `/app/${topWindowId}` : "/";
    if (next !== pathname) window.history.replaceState(null, "", next);
  }, [phase, topWindowId, pathname]);

  if (phase === "boot") return <BootScreen onDone={finishBoot} />;
  if (phase === "lock") return <LockScreen onUnlock={unlock} />;

  return (
    <>
      {isMobile ? <MobileShell /> : <Desktop />}
      <Notifications />
    </>
  );
}
