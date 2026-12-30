"use client";

import { useState, type FormEvent } from "react";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

interface BrowserTab {
  label: string;
  url: string;
}

// Verified by checking each site's response headers (X-Frame-Options / CSP
// frame-ancestors) on 2026-12-30. Only hosts confirmed not to block framing
// go here; every other tab gets the "Open in new tab" fallback instead of a
// guess, per SRS 7.6: "Only embed sites known to allow framing... Do not
// build a proxy." Re-check if a site changes its embedding policy.
const FRAMEABLE_HOSTS = new Set([
  "music-maala.vercel.app",
  "lakshyasharmaportfolio.vercel.app",
]);

function allowsFraming(url: string): boolean {
  try {
    return FRAMEABLE_HOSTS.has(new URL(url).hostname);
  } catch {
    return false;
  }
}

function buildTabs(): BrowserTab[] {
  const tabs: BrowserTab[] = [];
  if (profile.socials.github) {
    tabs.push({ label: "GitHub", url: profile.socials.github });
  }
  if (profile.socials.linkedin) {
    tabs.push({ label: "LinkedIn", url: profile.socials.linkedin });
  }
  if (profile.socials.instagram) {
    tabs.push({ label: "Instagram", url: profile.socials.instagram });
  }
  for (const project of projects) {
    if (project.demoUrl) {
      tabs.push({ label: project.name, url: project.demoUrl });
    }
  }
  return tabs;
}

const TABS = buildTabs();

export default function BrowserApp() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [search, setSearch] = useState("");
  const active: BrowserTab | undefined = TABS[activeIndex];

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const query = search.trim();
    if (query.length === 0) {
      return;
    }
    window.open(
      `https://www.google.com/search?q=${encodeURIComponent(query)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <div className="flex h-full flex-col gap-2 p-2">
      <div
        className="flex items-center gap-1 overflow-x-auto border-b border-[var(--os-border)] pb-1"
        role="tablist"
        aria-label="Browser tabs"
      >
        {TABS.map((tab, i) => (
          <button
            key={tab.url}
            type="button"
            role="tab"
            aria-selected={activeIndex === i}
            onClick={() => setActiveIndex(i)}
            className={`shrink-0 rounded-md px-2 py-1 text-xs ${
              activeIndex === i
                ? "bg-[var(--os-accent)] text-[var(--os-accent-fg)]"
                : "bg-[var(--os-surface-2)] text-[var(--os-fg)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSearch} className="flex items-center gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search Google…"
          aria-label="Search Google"
          className="flex-1 rounded-md border border-[var(--os-border)] bg-[var(--os-surface)] px-3 py-1.5 text-sm text-[var(--os-fg)]"
        />
        <button
          type="submit"
          className="rounded-md border border-[var(--os-border)] px-3 py-1.5 text-sm text-[var(--os-fg)]"
        >
          Search
        </button>
      </form>

      <div className="min-h-0 flex-1">
        {!active ? (
          <p className="p-4 text-sm text-[var(--os-fg-muted)]">
            No links configured.
          </p>
        ) : allowsFraming(active.url) ? (
          <iframe
            src={active.url}
            title={active.label}
            className="h-full w-full rounded-md border border-[var(--os-border)] bg-white"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 rounded-md border border-[var(--os-border)] p-6 text-center text-sm text-[var(--os-fg-muted)]">
            <p>{active.label} doesn&apos;t allow embedding.</p>
            <a
              href={active.url}
              target="_blank"
              rel="noreferrer"
              className="underline text-[var(--os-fg)]"
            >
              Open in new tab ↗
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
