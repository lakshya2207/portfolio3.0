"use client";

import { useNotificationStore } from "@/lib/os/notification-store";

export function Notifications() {
  const notifications = useNotificationStore((s) => s.notifications);
  const dismiss = useNotificationStore((s) => s.dismiss);

  if (notifications.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-2 top-2 z-[9999] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:top-3 sm:right-3 sm:items-end"
      role="region"
      aria-label="Notifications"
    >
      {notifications.map((n) => (
        <div
          key={n.id}
          role="status"
          className="pointer-events-auto flex w-full items-start justify-between gap-2 rounded-lg border border-[var(--os-border)] bg-[var(--os-surface)] p-3 shadow-lg sm:w-72"
        >
          <div className="flex flex-col gap-0.5">
            <p className="text-xs font-semibold text-[var(--os-fg)]">
              {n.title}
            </p>
            {n.body && (
              <p className="text-xs text-[var(--os-fg-muted)]">{n.body}</p>
            )}
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => dismiss(n.id)}
            className="shrink-0 text-xs text-[var(--os-fg-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)]"
          >
            &times;
          </button>
        </div>
      ))}
    </div>
  );
}
