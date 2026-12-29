"use client";

import Link from "next/link";
import type { Profile } from "@/lib/os/registry";

const TILES: { profile: Profile; label: string; blurb: string }[] = [
  { profile: "work", label: "Work", blurb: "Projects, resume, contact" },
  { profile: "creator", label: "Creator", blurb: "Music, sketches, reels" },
];

export function LockScreen({
  onUnlock,
}: {
  onUnlock: (profile: Profile) => void;
}) {
  return (
    <main className="flex h-dvh w-dvw flex-col items-center justify-center gap-10 bg-[image:var(--os-wallpaper)] px-6 text-center">
      <h1 className="text-2xl font-semibold text-[var(--os-fg)]">LakshyaOS</h1>
      <div className="flex flex-col gap-4 sm:flex-row">
        {TILES.map((tile) => (
          <button
            key={tile.profile}
            type="button"
            onClick={() => onUnlock(tile.profile)}
            // Full visible text, not just the label: WCAG 2.5.3 requires the
            // accessible name to include all of a control's visible text.
            aria-label={`${tile.label} ${tile.blurb}`}
            className="flex w-48 flex-col items-center gap-1 rounded-2xl border border-[var(--os-border)] bg-[var(--os-surface)] px-6 py-8 shadow-lg transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <span className="text-lg font-semibold text-[var(--os-fg)]">
              {tile.label}
            </span>{" "}
            {/* The space above is load-bearing: without a real text node
                between these spans, "Work" and "Projects..." run together
                with no word boundary, so axe's tokenizer can't match the
                aria-label above against this visible text. */}
            <span className="text-xs text-[var(--os-fg-muted)]">
              {tile.blurb}
            </span>
          </button>
        ))}
      </div>
      <Link
        href="/resume"
        className="text-sm text-[var(--os-fg-muted)] underline underline-offset-4 hover:text-[var(--os-fg)]"
      >
        Just show me the resume
      </Link>
    </main>
  );
}
