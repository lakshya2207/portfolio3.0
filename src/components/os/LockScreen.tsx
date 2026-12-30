"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { profile } from "@/content/profile";
import { useClock } from "@/lib/os/use-clock";

function Clock() {
  const now = useClock();

  return (
    <div className="relative flex flex-col items-center gap-1 text-[var(--os-fg)]">
      <span className="text-6xl font-semibold tracking-tight tabular-nums drop-shadow-sm">
        {now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
      </span>
      <span className="text-sm font-medium text-[var(--os-fg-muted)]">
        {now.toLocaleDateString([], {
          weekday: "long",
          month: "long",
          day: "numeric",
        })}
      </span>
    </div>
  );
}

export function LockScreen({
  onUnlock,
}: {
  onUnlock: (visitorName?: string) => void;
}) {
  const [name, setName] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    // A name is a personalisation nicety, never a gate: no network call and
    // no requirement to type one (SRS §3 risk table — entry never depends
    // on a backend round trip).
    onUnlock(name.trim() || undefined);
  }

  return (
    <main className="relative flex h-dvh w-dvw flex-col items-center justify-center gap-8 overflow-hidden bg-[image:var(--os-wallpaper)] px-6 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-[var(--os-accent)]/25 blur-3xl" />
        <div className="absolute -right-16 -bottom-40 h-[28rem] w-[28rem] rounded-full bg-[var(--os-accent)]/15 blur-3xl" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/0 via-black/0 to-black/15" />
      </div>

      <Clock />

      <div className="relative z-10 flex w-full max-w-sm flex-col items-center gap-5 rounded-2xl border border-[var(--os-border)] bg-[var(--os-surface)]/80 p-8 shadow-2xl backdrop-blur-xl">
        {/* eslint-disable-next-line @next/next/no-img-element -- a small,
            pre-sized local asset; next/image's optimizer needs sharp, which
            isn't available in this Cloudflare Workers build. */}
        <img
          src={profile.photo}
          alt={profile.name}
          width={96}
          height={96}
          className="h-24 w-24 rounded-full object-cover shadow-lg ring-2 ring-[var(--os-accent)]/40"
        />
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold text-[var(--os-fg)]">
            {profile.name}
          </h1>
          <span className="text-xs text-[var(--os-fg-muted)]">
            A portfolio that works like a desktop
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex w-full flex-col items-center gap-3"
        >
          <label htmlFor="visitor-name" className="sr-only">
            Your name
          </label>
          <input
            id="visitor-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name to continue"
            autoComplete="off"
            className="w-full rounded-lg border border-[var(--os-border)] bg-[var(--os-surface)] px-4 py-2.5 text-center text-sm text-[var(--os-fg)] shadow-inner placeholder:text-[var(--os-fg-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)]"
          />
          <button
            type="submit"
            className="w-full rounded-lg bg-[var(--os-accent)] px-8 py-2.5 text-sm font-medium text-[var(--os-accent-fg)] shadow-md transition-transform hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--os-accent)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            Sign in
          </button>
        </form>
      </div>

      <Link
        href="/resume"
        className="relative z-10 text-xs text-[var(--os-fg-muted)] underline underline-offset-4 hover:text-[var(--os-fg)]"
      >
        Just show me the resume
      </Link>
    </main>
  );
}
