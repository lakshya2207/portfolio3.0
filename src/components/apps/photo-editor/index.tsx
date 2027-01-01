"use client";

// Photopea is a full, free, in-browser image editor (a real Photoshop
// alternative) that explicitly supports being iframed — unlike the
// Browser app's allowlist, this isn't a guess (SRS 7.6's "only embed sites
// known to allow framing" is satisfied by Photopea's own published API at
// https://www.photopea.com/api/). "Open in new tab" stays alongside it for
// the same reason as Code's github1s embed: a cross-origin iframe can't
// report whether it actually loaded.
export default function PhotoEditorApp() {
  return (
    <div className="flex h-full flex-col gap-2 p-2">
      <div className="flex items-center justify-between px-1 text-xs text-[var(--os-fg-muted)]">
        <p>A full image editor, right in this window.</p>
        <a
          href="https://www.photopea.com"
          target="_blank"
          rel="noreferrer"
          className="shrink-0 underline"
        >
          Open in new tab ↗
        </a>
      </div>
      <iframe
        src="https://www.photopea.com"
        title="Photopea image editor"
        className="min-h-0 flex-1 rounded-md border border-[var(--os-border)] bg-white"
      />
    </div>
  );
}
