"use client";

import { useState } from "react";
import Embed from "react-embed";
import { reels } from "@/content/reels";

function FallbackLink({ url }: { url: string }) {
  return (
    <div className="flex aspect-[9/16] flex-col items-center justify-center gap-2 rounded-md border border-[var(--os-border)] p-3 text-center text-xs text-[var(--os-fg-muted)]">
      <p>This embed didn&apos;t load.</p>
      <a href={url} target="_blank" rel="noreferrer" className="underline">
        Open it directly ↗
      </a>
    </div>
  );
}

function ReelTile({ title, url }: { title: string; url: string }) {
  const [opened, setOpened] = useState(false);

  return (
    <div className="flex flex-col gap-1">
      {opened ? (
        // SRS 7.10: load the embed only after a click, not up front.
        <Embed url={url} width={260} fallback={<FallbackLink url={url} />} />
      ) : (
        <button
          type="button"
          onClick={() => setOpened(true)}
          aria-label={`Load the embed for ${title}`}
          className="flex aspect-[9/16] w-full items-center justify-center rounded-md border border-[var(--os-border)] bg-[var(--os-surface-2)] text-2xl text-[var(--os-fg-muted)]"
        >
          ▶
        </button>
      )}
      <p className="truncate text-xs font-medium text-[var(--os-fg)]">
        {title}
      </p>
      {/* Always present, not only as a failure fallback (SRS 7.10). */}
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="truncate text-xs text-[var(--os-fg-muted)] underline"
      >
        Open directly ↗
      </a>
    </div>
  );
}

export default function ReelsApp() {
  if (reels.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-[var(--os-fg-muted)]">
        <p className="text-sm font-medium">Reels</p>
        <p className="text-xs">No reels added here yet.</p>
      </div>
    );
  }

  return (
    <div className="grid h-full grid-cols-2 gap-3 overflow-y-auto p-3 sm:grid-cols-3">
      {reels.map((reel) => (
        <ReelTile key={reel.url} title={reel.title} url={reel.url} />
      ))}
    </div>
  );
}
