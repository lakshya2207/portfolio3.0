"use client";

import { useState } from "react";
import { profile } from "@/content/profile";
import { featuredRepos, type FeaturedRepo } from "@/content/repos";

function embedUrl(repo: FeaturedRepo): string {
  const path = repo.url.replace(/^https?:\/\/github\.com\//, "");
  return `https://github1s.com/${path}`;
}

// The description and "Open in new tab" link are always shown next to the
// embed, not swapped in only on failure: a cross-origin iframe can't tell
// us whether it actually rendered the repo, so the fallback has to be
// unconditional to be reliable (SRS 7.5: "If the embed fails, show repo
// description and link" / "Always provide Open in new tab").
function RepoView({ repo }: { repo: FeaturedRepo }) {
  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex items-start justify-between gap-2 text-xs">
        <div>
          <p className="font-medium text-[var(--os-fg)]">{repo.name}</p>
          <p className="text-[var(--os-fg-muted)]">{repo.description}</p>
        </div>
        <a
          href={repo.url}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 underline text-[var(--os-fg-muted)]"
        >
          Open in new tab ↗
        </a>
      </div>
      <iframe
        src={embedUrl(repo)}
        title={`${repo.name} source`}
        className="min-h-0 flex-1 rounded-md border border-[var(--os-border)] bg-white"
      />
    </div>
  );
}

export default function CodeApp() {
  const [selected, setSelected] = useState(0);

  if (featuredRepos.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-sm text-[var(--os-fg-muted)]">
        <p>No repos are featured here yet.</p>
        {profile.socials.github && (
          <a
            href={profile.socials.github}
            target="_blank"
            rel="noreferrer"
            className="underline text-[var(--os-fg)]"
          >
            See my GitHub ↗
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-2 p-3">
      {featuredRepos.length > 1 && (
        <div
          className="flex gap-1 overflow-x-auto"
          role="tablist"
          aria-label="Repos"
        >
          {featuredRepos.map((repo, i) => (
            <button
              key={repo.url}
              type="button"
              role="tab"
              aria-selected={selected === i}
              onClick={() => setSelected(i)}
              className={`shrink-0 rounded-md px-2 py-1 text-xs ${
                selected === i
                  ? "bg-[var(--os-accent)] text-[var(--os-accent-fg)]"
                  : "bg-[var(--os-surface-2)] text-[var(--os-fg)]"
              }`}
            >
              {repo.name}
            </button>
          ))}
        </div>
      )}
      <div className="min-h-0 flex-1">
        <RepoView repo={featuredRepos[selected]} />
      </div>
    </div>
  );
}
