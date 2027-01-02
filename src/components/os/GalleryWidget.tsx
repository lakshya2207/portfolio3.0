import { useEffect, useState } from "react";
import type { PublicPostcard } from "@/components/apps/gallery/GalleryWall";
import { PostcardArt } from "@/components/apps/gallery/PostcardArt";
import { POSTCARD_ACCENTS, POSTCARD_FONTS } from "@/lib/schemas/postcard";
import { useNotificationStore } from "@/lib/os/notification-store";

const LAST_SEEN_KEY = "lakshyaos:gallery-last-seen";
const NOTIFIED_THIS_SESSION_KEY = "lakshyaos:gallery-notified";

// How long each face (front or back) stays on screen before the widget
// moves to the next step of its auto-play loop.
const HOLD_MS = 5000;

// SRS 8.2: "3 featured or latest cards" on the desktop, plus one notification
// per session for a card newer than the visitor's last visit. The database
// being unreachable must not break the desktop (SRS rule 6), so a failed
// fetch just leaves the widget hidden rather than showing an error.
export function GalleryWidget({
  onOpen,
  topClassName = "top-3",
}: {
  onOpen: () => void;
  /** Clears Orchard's top bar, which Panes doesn't have. */
  topClassName?: string;
}) {
  const [cards, setCards] = useState<PublicPostcard[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const pushNotification = useNotificationStore((s) => s.push);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const response = await fetch("/api/postcards");
        if (!response.ok) {
          return;
        }
        const data = (await response.json()) as { items: PublicPostcard[] };
        if (cancelled || data.items.length === 0) {
          return;
        }

        const featured = data.items.filter((item) => item.featured);
        const rest = data.items.filter((item) => !item.featured);
        setCards([...featured, ...rest].slice(0, 3));

        const newest = data.items[0];
        const lastSeen = window.localStorage.getItem(LAST_SEEN_KEY);
        const hasNotifiedThisSession = window.sessionStorage.getItem(
          NOTIFIED_THIS_SESSION_KEY,
        );
        if (
          lastSeen &&
          !hasNotifiedThisSession &&
          new Date(newest.createdAt) > new Date(lastSeen)
        ) {
          pushNotification({
            title: "New postcard",
            body: `New postcard from ${newest.name}`,
            onClickAppId: "gallery",
          });
          window.sessionStorage.setItem(NOTIFIED_THIS_SESSION_KEY, "1");
        }
        window.localStorage.setItem(LAST_SEEN_KEY, newest.createdAt);
      } catch {
        // Offline-friendly: just leave the widget hidden, no error UI on the desktop.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pushNotification]);

  // Auto-play: show a card's front, flip it to the back, then either slide
  // to the next card's front (more than one card) or flip back to the same
  // front (only one card) — and repeat forever. Runs regardless of reduced
  // motion (the CSS below turns the flip/slide into an instant swap in that
  // case, via reduce-motion:[transition:none] and the .reduce-motion
  // .os-card-slide-in override) — a reduced-motion preference mutes the
  // animation, it doesn't freeze the widget.
  useEffect(() => {
    if (cards.length === 0) return;

    const id = setInterval(() => {
      setFlipped((wasFlipped) => {
        if (!wasFlipped) return true;
        if (cards.length > 1) {
          setIndex((i) => (i + 1) % cards.length);
        }
        return false;
      });
    }, HOLD_MS);
    return () => clearInterval(id);
  }, [cards.length]);

  if (cards.length === 0) {
    return null;
  }

  const card = cards[index];
  const accent = POSTCARD_ACCENTS[card.accentColor];

  return (
    <button
      type="button"
      onClick={onOpen}
      // Distinct from (not just suffixed onto) the desktop icon's "Open
      // Visitors' Gallery" — same destination, different trigger — so a
      // substring-based accessible-name query can't match both when they're
      // on screen at once, and a screen reader user can tell them apart.
      aria-label="Recent postcards from the Visitors' Gallery"
      className={`absolute right-3 z-10 transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--os-accent)] reduce-motion:transition-none reduce-motion:hover:scale-100 [perspective:900px] ${topClassName}`}
    >
      <div
        key={index}
        className="os-card-slide-in relative aspect-[3/2] w-40 [transform-style:preserve-3d] [transition:transform_700ms_ease-in-out] reduce-motion:[transition:none]"
        style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
      >
        <div className="absolute inset-0 overflow-hidden rounded-md border border-[var(--os-border)] shadow-lg [backface-visibility:hidden]">
          <PostcardArt drawing={card.drawing} className="h-full w-full" />
        </div>
        <div
          style={{
            backgroundColor: accent.bg,
            color: accent.fg,
            fontFamily: `var(${POSTCARD_FONTS[card.font].cssVar})`,
          }}
          className="absolute inset-0 flex flex-col gap-1 overflow-hidden rounded-md border border-[var(--os-border)] p-2.5 text-left text-sm shadow-lg [backface-visibility:hidden] [transform:rotateY(180deg)]"
        >
          <p className="truncate font-medium">{card.name}</p>
          <p className="line-clamp-3 flex-1 opacity-80">{card.message}</p>
        </div>
      </div>
    </button>
  );
}
