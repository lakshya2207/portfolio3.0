"use client";

import { useNotificationStore } from "@/lib/os/notification-store";
import { useWindowStore } from "@/lib/os/window-store";

export function Notifications() {
  const notifications = useNotificationStore((s) => s.notifications);
  const dismiss = useNotificationStore((s) => s.dismiss);
  const open = useWindowStore((s) => s.open);

  if (notifications.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-2 top-2 z-[9999] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:top-3 sm:right-3 sm:items-end"
      role="region"
      aria-label="Notifications"
    >
      {notifications.map((n) => {
        const actionable = Boolean(n.onClickAppId);

        function activate() {
          if (n.onClickAppId) open(n.onClickAppId);
          dismiss(n.id);
        }

        return (
          <div
            key={n.id}
            role={actionable ? "button" : "status"}
            tabIndex={actionable ? 0 : undefined}
            onClick={actionable ? activate : undefined}
            onKeyDown={
              actionable
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      activate();
                    }
                  }
                : undefined
            }
            className={`pointer-events-auto flex w-full items-start justify-between gap-2 rounded-lg border border-[var(--os-border)] bg-[var(--os-surface)] p-3 shadow-lg sm:w-72 ${
              actionable
                ? "cursor-pointer hover:border-[var(--os-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)]"
                : ""
            }`}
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
              onClick={(e) => {
                e.stopPropagation();
                dismiss(n.id);
              }}
              className="shrink-0 text-xs text-[var(--os-fg-muted)] hover:text-[var(--os-fg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--os-accent)]"
            >
              &times;
            </button>
          </div>
        );
      })}
    </div>
  );
}
