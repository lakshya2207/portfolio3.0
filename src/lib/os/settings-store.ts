import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";
export type ThemeName = "panes" | "orchard";
export type ColorScheme = "light" | "dark" | "system";
export type ReducedMotionSetting = "system" | "on" | "off";

interface SettingsStore {
  /** Whether this browser has been through the lock screen before. */
  hasSignedIn: boolean;
  /** What the visitor typed on the lock screen, if anything. Drives local
   * personalisation (e.g. the Welcome app's greeting) and, best-effort, is
   * also posted once to POST /api/visitors by OsRoot's unlock() so the owner
   * can see who's stopped by — never a requirement of signing in itself. */
  visitorName: string | null;
  theme: ThemeName;
  colorScheme: ColorScheme;
  sound: boolean;
  reducedMotion: ReducedMotionSetting;

  setSignedIn: (value: boolean) => void;
  setVisitorName: (name: string | null) => void;
  setTheme: (theme: ThemeName) => void;
  setColorScheme: (scheme: ColorScheme) => void;
  setSound: (sound: boolean) => void;
  setReducedMotion: (value: ReducedMotionSetting) => void;
  /** Drops the visitor back to the lock screen and clears their local name. */
  signOut: () => void;
}

/** localStorage is wrapped in try/catch: private browsing or a full quota can throw. */
const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value);
    } catch {
      // Ignore: settings just won't persist this session.
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
    } catch {
      // Ignore.
    }
  },
};

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      hasSignedIn: false,
      visitorName: null,
      theme: "panes",
      colorScheme: "system",
      sound: false,
      reducedMotion: "system",

      setSignedIn: (hasSignedIn) => set({ hasSignedIn }),
      setVisitorName: (visitorName) => set({ visitorName }),
      setTheme: (theme) => set({ theme }),
      setColorScheme: (colorScheme) => set({ colorScheme }),
      setSound: (sound) => set({ sound }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      signOut: () => set({ hasSignedIn: false, visitorName: null }),
    }),
    {
      name: "lakshyaos-settings",
      storage: createJSONStorage(() => safeLocalStorage),
    },
  ),
);
