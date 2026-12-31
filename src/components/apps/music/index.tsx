"use client";

import { music } from "@/content/music";

// open.spotify.com/playlist/<id> -> open.spotify.com/embed/playlist/<id>.
// Spotify's /embed/ path is its own official embeddable widget (unlike a
// regular open.spotify.com page), so framing it doesn't run into the
// X-Frame-Options wall the Browser app works around for other sites.
function toEmbedUrl(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.hostname !== "open.spotify.com") return null;
  return `https://open.spotify.com/embed${parsed.pathname}`;
}

export default function MusicApp() {
  const embedUrl = toEmbedUrl(music.playlistUrl);

  if (!embedUrl) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-sm text-[var(--os-fg-muted)]">
        <p>No playlist configured.</p>
      </div>
    );
  }

  return (
    <div className="h-full w-full bg-[var(--os-surface)] p-2">
      <iframe
        src={embedUrl}
        title="Spotify playlist"
        className="h-full w-full rounded border-0"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    </div>
  );
}
