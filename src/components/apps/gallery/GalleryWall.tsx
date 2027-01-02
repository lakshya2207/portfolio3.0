"use client";
import { useEffect, useState } from "react";
import type {
  Drawing,
  PostcardAccentId,
  PostcardFontId,
} from "@/lib/schemas/postcard";
import { POSTCARD_ACCENTS, POSTCARD_FONTS } from "@/lib/schemas/postcard";
import { PostcardArt } from "./PostcardArt";

export interface PublicPostcard {
  id: string;
  name: string;
  message: string;
  link?: string;
  accentColor: PostcardAccentId;
  font: PostcardFontId;
  drawing: Drawing;
  featured: boolean;
  createdAt: string;
}

interface ListResponse {
  items: PublicPostcard[];
  nextCursor: string | null;
}

function PostcardCard({ postcard }: { postcard: PublicPostcard }) {
  const [flipped, setFlipped] = useState(false);

  function toggle() {
    setFlipped((f) => !f);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={
        flipped
          ? `Postcard from ${postcard.name}, showing the message`
          : `Postcard from ${postcard.name}, showing the drawing`
      }
      className="flex aspect-[3/2] w-full flex-col overflow-hidden rounded-md border border-[var(--os-border)] bg-[var(--os-surface)] text-left"
    >
      {flipped ? (
        <div
          style={{
            backgroundColor: POSTCARD_ACCENTS[postcard.accentColor].bg,
            color: POSTCARD_ACCENTS[postcard.accentColor].fg,
            fontFamily: `var(${POSTCARD_FONTS[postcard.font].cssVar})`,
          }}
          className="flex h-full flex-col gap-1 p-3 text-base"
        >
          <p className="font-medium">{postcard.name}</p>
          <p className="flex-1 overflow-hidden opacity-80">
            {postcard.message}
          </p>
          {postcard.link && (
            <span className="truncate text-xs underline">{postcard.link}</span>
          )}
        </div>
      ) : (
        <PostcardArt drawing={postcard.drawing} className="h-full w-full" />
      )}
    </button>
  );
}

export function GalleryWall({ onDraw }: { onDraw: () => void }) {
  const [items, setItems] = useState<PublicPostcard[] | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  async function fetchPage(after: string | null) {
    try {
      const url = after
        ? `/api/postcards?cursor=${encodeURIComponent(after)}`
        : "/api/postcards";
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("fetch failed");
      }
      const data = (await response.json()) as ListResponse;
      setItems((prev) =>
        prev && after ? [...prev, ...data.items] : data.items,
      );
      setCursor(data.nextCursor);
      setError(false);
    } catch {
      setError(true);
    }
  }

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const url = "/api/postcards";
      try {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error("fetch failed");
        }
        const data = (await response.json()) as ListResponse;
        if (cancelled) {
          return;
        }
        setItems(data.items);
        setCursor(data.nextCursor);
      } catch {
        if (!cancelled) {
          setError(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-sm text-[var(--os-fg-muted)]">
          The gallery couldn&apos;t load right now.
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setError(false);
              setItems(null);
              void fetchPage(null);
            }}
            className="rounded-md border border-[var(--os-border)] px-4 py-2 text-sm text-[var(--os-fg)]"
          >
            Retry
          </button>
          {/* Drawing a postcard doesn't depend on this listing having
              loaded, so it stays available even if the gallery itself is
              briefly unreachable (SRS rule 6). */}
          <button
            type="button"
            onClick={onDraw}
            className="rounded-md bg-[var(--os-accent)] px-4 py-2 text-sm text-[var(--os-accent-fg)]"
          >
            Draw a postcard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--os-fg-muted)]">
          Click a card to flip it. Draw one of your own!
        </p>
        <button
          type="button"
          onClick={onDraw}
          className="rounded-md bg-[var(--os-accent)] px-4 py-2 text-sm text-[var(--os-accent-fg)]"
        >
          Draw a postcard
        </button>
      </div>

      {items === null ? (
        <p className="text-sm text-[var(--os-fg-muted)]">Loading…</p>
      ) : items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center text-[var(--os-fg-muted)]">
          <p className="text-sm">
            No postcards yet — be the first to leave one.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">
          {items.map((postcard) => (
            <PostcardCard key={postcard.id} postcard={postcard} />
          ))}
        </div>
      )}

      {cursor && (
        <button
          type="button"
          disabled={loadingMore}
          onClick={async () => {
            setLoadingMore(true);
            await fetchPage(cursor);
            setLoadingMore(false);
          }}
          className="self-center rounded-md border border-[var(--os-border)] px-4 py-2 text-sm text-[var(--os-fg)] disabled:opacity-40"
        >
          {loadingMore ? "Loading…" : "Load more"}
        </button>
      )}
    </div>
  );
}
