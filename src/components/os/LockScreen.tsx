"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

const OWNER_NAME = "Lakshya Sharma";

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
        <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-[var(--os-accent)]/20 blur-3xl" />
        <div className="absolute -right-16 -bottom-40 h-[28rem] w-[28rem] rounded-full bg-[var(--os-accent)]/10 blur-3xl" />
      </div>

      <p className="absolute top-6 left-1/2 -translate-x-1/2 text-xs font-medium tracking-[0.2em] text-[var(--os-fg-muted)] uppercase">
        LakshyaOS
      </p>

      <div className="relative flex flex-col items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element -- a small,
            pre-sized local asset; next/image's optimizer needs sharp, which
            isn't available in this Cloudflare Workers build. */}
        <img
          src="/images/owner-avatar.webp"
          alt={OWNER_NAME}
          width={140}
          height={140}
          className="h-[140px] w-[140px] rounded-full object-cover shadow-xl ring-1 ring-[var(--os-border)]"
        />
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold text-[var(--os-fg)]">
            {OWNER_NAME}
          </h1>
          <span className="text-sm text-[var(--os-fg-muted)]">
            LakshyaOS — a portfolio that works like a desktop
          </span>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="relative flex w-72 flex-col items-center gap-3"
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
          className="w-full rounded-lg border border-[var(--os-border)] bg-[var(--os-surface)] px-4 py-2.5 text-center text-sm text-[var(--os-fg)] placeholder:text-[var(--os-fg-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)]"
        />
        <button
          type="submit"
          className="rounded-lg border border-[var(--os-border)] bg-[var(--os-surface)] px-8 py-2 text-sm font-medium text-[var(--os-fg)] shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-[var(--os-surface-2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
        >
          Sign in
        </button>
      </form>

      <Link
        href="/resume"
        className="relative text-xs text-[var(--os-fg-muted)] underline underline-offset-4 hover:text-[var(--os-fg)]"
      >
        Just show me the resume
      </Link>
    </main>
  );
}
