"use client";

import { useEffect, useState } from "react";

/**
 * Current time, ticking every second. Only mount this from a component that
 * renders purely client-side (after boot, like the lock screen or taskbar),
 * since the real time would otherwise cause a server/client hydration
 * mismatch.
 */
export function useClock(): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return now;
}
