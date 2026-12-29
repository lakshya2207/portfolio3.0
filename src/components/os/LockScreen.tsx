"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Profile } from "@/lib/os/registry";

const TILES: {
  profile: Profile;
  label: string;
  blurb: string;
  icon: string;
  glow: string;
}[] = [
  {
    profile: "work",
    label: "Work",
    blurb: "Projects, resume, contact",
    icon: "💼",
    glow: "#3b4de0",
  },
  {
    profile: "creator",
    label: "Creator",
    blurb: "Music, sketches, reels",
    icon: "🎨",
    glow: "#d9622b",
  },
];

function greeting(hour: number) {
  if (hour < 5) return "Good night";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** Clock starts null so server and first client render match exactly; the
 * real time is filled in by this effect after mount. */
function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    // Deliberate one-time correction once the real clock is readable
    // client-side (it must stay null through the server render and first
    // client render, which always agree, to avoid a hydration mismatch).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export function LockScreen({
  onUnlock,
}: {
  onUnlock: (profile: Profile) => void;
}) {
  const now = useClock();
  const time = now?.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
  const date = now?.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <main className="relative flex h-dvh w-dvw flex-col items-center justify-center gap-12 overflow-hidden bg-[image:var(--os-wallpaper)] px-6 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-[var(--os-accent)]/20 blur-3xl" />
        <div className="absolute -right-16 -bottom-40 h-[28rem] w-[28rem] rounded-full bg-[var(--os-accent)]/10 blur-3xl" />
      </div>

      <h1 className="absolute top-6 left-1/2 -translate-x-1/2 text-xs font-medium tracking-[0.2em] text-[var(--os-fg-muted)] uppercase">
        LakshyaOS
      </h1>

      <div className="relative flex flex-col items-center gap-1">
        <span className="text-6xl font-semibold tracking-tight text-[var(--os-fg)] tabular-nums sm:text-7xl">
          {time ?? "\u00A0"}
        </span>
        <span className="text-sm text-[var(--os-fg-muted)]">
          {date ? `${greeting(now!.getHours())} · ${date}` : "\u00A0"}
        </span>
      </div>

      <div className="relative flex flex-col gap-6 sm:flex-row sm:gap-10">
        {TILES.map((tile) => (
          <button
            key={tile.profile}
            type="button"
            onClick={() => onUnlock(tile.profile)}
            // Full visible text, not just the label: WCAG 2.5.3 requires the
            // accessible name to include all of a control's visible text.
            aria-label={`${tile.label} ${tile.blurb}`}
            className="group flex w-44 flex-col items-center gap-3 rounded-2xl p-3 transition-transform hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <span
              aria-hidden="true"
              className="flex h-20 w-20 items-center justify-center rounded-full text-3xl ring-1 ring-[var(--os-border)] transition-shadow group-hover:ring-2"
              style={{
                backgroundColor: `${tile.glow}1a`,
                boxShadow: `0 8px 24px -10px ${tile.glow}66`,
              }}
            >
              {tile.icon}
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-base font-semibold text-[var(--os-fg)]">
                {tile.label}
              </span>{" "}
              {/* The space above is load-bearing: without a real text node
                  between these spans, "Work" and "Projects..." run together
                  with no word boundary, so axe's tokenizer can't match the
                  aria-label above against this visible text. */}
              <span className="text-xs text-[var(--os-fg-muted)]">
                {tile.blurb}
              </span>
            </span>
          </button>
        ))}
      </div>

      <Link
        href="/resume"
        className="relative text-xs text-[var(--os-fg-muted)] underline underline-offset-4 hover:text-[var(--os-fg)]"
      >
        Just show me the resume
      </Link>
    </main>
  );
}
