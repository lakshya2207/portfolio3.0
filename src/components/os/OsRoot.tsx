"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Profile } from "@/lib/os/registry";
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
  const profile = useSettingsStore((s) => s.profile);
  const setProfile = useSettingsStore((s) => s.setProfile);
  const open = useWindowStore((s) => s.open);
  const topWindowId = useWindowStore((s) => s.topWindowId());
  const isMobile = useMediaQuery(MOBILE_BREAKPOINT_QUERY);
  const router = useRouter();
  const pathname = usePathname();

  // A deep link skips boot and the lock screen entirely (SRS 5.1). Both
  // branches here must agree with the server-rendered markup (deepLinkAppId
  // comes from the URL, so it's identical server- and client-side); the
  // sessionStorage/profile check only happens client-side in an effect
  // below, to avoid a hydration mismatch.
  const [phase, setPhase] = useState<Phase>(() =>
    deepLinkAppId ? "desktop" : "boot",
  );

  useEffect(() => {
    if (deepLinkAppId) {
      sessionStorage.setItem("lakshyaos:booted", "1");
      if (!profile) setProfile("work");
      open(deepLinkAppId);
      return;
    }
    if (sessionStorage.getItem("lakshyaos:booted")) {
      // Deliberate one-time correction once sessionStorage is readable
      // client-side, to skip boot/lock on a repeat visit this session
      // without a server/client hydration mismatch.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPhase(profile ? "desktop" : "lock");
    }
    // Only run once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function finishBoot() {
    sessionStorage.setItem("lakshyaos:booted", "1");
    setPhase(profile ? "desktop" : "lock");
  }

  function unlock(chosen: Profile) {
    setProfile(chosen);
    setPhase("desktop");
  }

  // WM-7: the focused app's URL is kept in sync; replace avoids history spam.
  useEffect(() => {
    if (phase !== "desktop") return;
    const next = topWindowId ? `/app/${topWindowId}` : "/";
    if (next !== pathname) router.replace(next, { scroll: false });
  }, [phase, topWindowId, pathname, router]);

  if (phase === "boot") return <BootScreen onDone={finishBoot} />;
  if (phase === "lock") return <LockScreen onUnlock={unlock} />;

  return (
    <>
      {isMobile ? <MobileShell /> : <Desktop />}
      <Notifications />
    </>
  );
}
