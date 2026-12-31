import { useEffect, useState } from "react";
import type { PublicPostcard } from "@/components/apps/gallery/GalleryWall";
import { PostcardArt } from "@/components/apps/gallery/PostcardArt";
import { useNotificationStore } from "@/lib/os/notification-store";

const LAST_SEEN_KEY = "lakshyaos:gallery-last-seen";
const NOTIFIED_THIS_SESSION_KEY = "lakshyaos:gallery-notified";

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

  if (cards.length === 0) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      // Distinct from (not just suffixed onto) the desktop icon's "Open
      // Visitors' Gallery" — same destination, different trigger — so a
      // substring-based accessible-name query can't match both when they're
      // on screen at once, and a screen reader user can tell them apart.
      aria-label="Recent postcards from the Visitors' Gallery"
      className={`absolute right-3 z-10 flex gap-1 rounded border border-[var(--os-border)] bg-[var(--os-surface)]/90 p-2 backdrop-blur ${topClassName}`}
    >
      {cards.map((card) => (
        <PostcardArt
          key={card.id}
          drawing={card.drawing}
          className="h-10 w-16 rounded-sm"
        />
      ))}
    </button>
  );
}
