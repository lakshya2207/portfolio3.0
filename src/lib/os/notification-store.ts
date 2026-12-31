import { create } from "zustand";
import { playNotify } from "@/lib/os/sound";

export interface OsNotification {
  id: string;
  title: string;
  body?: string;
  /** Id of the app to open when the notification card is clicked, if any. */
  onClickAppId?: string;
}

interface NotificationStore {
  notifications: OsNotification[];
  push: (notification: Omit<OsNotification, "id">) => void;
  dismiss: (id: string) => void;
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  notifications: [],
  push: (notification) => {
    set((state) => ({
      notifications: [
        ...state.notifications,
        { ...notification, id: crypto.randomUUID() },
      ],
    }));
    playNotify();
  },
  dismiss: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),
}));
