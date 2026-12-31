import { create } from "zustand";
import { getApp } from "@/lib/os/registry";
import { playOpen, playClose } from "@/lib/os/sound";
import { useSettingsStore } from "@/lib/os/settings-store";

export type WindowMode = "normal" | "min" | "max";

export interface WindowState {
  id: string;
  appId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  mode: WindowMode;
  /** Bounds to restore to when leaving "max" mode. */
  restoreBounds: { x: number; y: number; w: number; h: number } | null;
}

interface WindowStore {
  windows: Record<string, WindowState>;
  nextZ: number;
  cascadeCount: number;

  open: (appId: string) => void;
  close: (id: string) => void;
  closeAll: () => void;
  focus: (id: string) => void;
  minimise: (id: string) => void;
  toggleMaximise: (id: string) => void;
  move: (id: string, x: number, y: number) => void;
  resize: (id: string, w: number, h: number, x?: number, y?: number) => void;
  cycleFocus: (direction: 1 | -1) => void;

  topWindowId: () => string | null;
}

const CASCADE_STEP = 32;
const CASCADE_WRAP = 8;
const CASCADE_START_Y = 72;
// Clear of the desktop's two-icon-column vertical rail (Desktop.tsx), so a
// freshly opened window never spawns on top of the icons a visitor would
// want to click next.
const CASCADE_START_X = 200;
const VIEWPORT_MARGIN = 24;

/** Height reserved for the Panes taskbar; windows never cover it. */
export const RESERVED_BOTTOM = 48;
/** Orchard's top bar and floating dock reserve both edges instead. */
const ORCHARD_RESERVED_TOP = 32;
const ORCHARD_RESERVED_BOTTOM = 64;

function reservedInsets(): { top: number; bottom: number } {
  const theme = useSettingsStore.getState().theme;
  return theme === "orchard"
    ? { top: ORCHARD_RESERVED_TOP, bottom: ORCHARD_RESERVED_BOTTOM }
    : { top: 0, bottom: RESERVED_BOTTOM };
}

function viewportSize() {
  if (typeof window === "undefined") return { width: 1280, height: 800 };
  const { top, bottom } = reservedInsets();
  return {
    width: window.innerWidth,
    height: window.innerHeight - top - bottom,
  };
}

function clampPosition(
  x: number,
  y: number,
  w: number,
): { x: number; y: number } {
  const { top } = reservedInsets();
  const { width, height } = viewportSize();
  const minX = -w + VIEWPORT_MARGIN;
  const minY = top;
  const maxX = width - VIEWPORT_MARGIN;
  const maxY = top + height - VIEWPORT_MARGIN;
  return {
    x: Math.min(Math.max(x, minX), Math.max(maxX, minX)),
    y: Math.min(Math.max(y, minY), Math.max(maxY, minY)),
  };
}

export const useWindowStore = create<WindowStore>((set, get) => ({
  windows: {},
  nextZ: 1,
  cascadeCount: 0,

  open: (appId) => {
    const app = getApp(appId);
    if (!app) return;

    const existing = Object.values(get().windows).find(
      (w) => w.appId === appId,
    );
    if (app.singleton && existing) {
      get().focus(existing.id);
      return;
    }

    const { width: vw, height: vh } = viewportSize();
    const w = Math.min(app.defaultSize.width, vw - VIEWPORT_MARGIN * 2);
    const h = Math.min(app.defaultSize.height, vh - VIEWPORT_MARGIN * 2);
    const cascade = get().cascadeCount % CASCADE_WRAP;
    const { x, y } = clampPosition(
      CASCADE_START_X + cascade * CASCADE_STEP,
      CASCADE_START_Y + cascade * CASCADE_STEP,
      w,
    );

    const id = app.singleton ? appId : `${appId}-${crypto.randomUUID()}`;
    const z = get().nextZ;

    set((state) => ({
      windows: {
        ...state.windows,
        [id]: { id, appId, x, y, w, h, z, mode: "normal", restoreBounds: null },
      },
      nextZ: z + 1,
      cascadeCount: state.cascadeCount + 1,
    }));
    playOpen();
  },

  close: (id) => {
    set((state) => {
      const rest = { ...state.windows };
      delete rest[id];
      return { windows: rest };
    });
    playClose();
  },

  closeAll: () => {
    set({ windows: {} });
  },

  focus: (id) => {
    set((state) => {
      const win = state.windows[id];
      if (!win) return state;
      const z = state.nextZ;
      return {
        windows: {
          ...state.windows,
          [id]: { ...win, z, mode: win.mode === "min" ? "normal" : win.mode },
        },
        nextZ: z + 1,
      };
    });
  },

  minimise: (id) => {
    set((state) => {
      const win = state.windows[id];
      if (!win) return state;
      return {
        windows: { ...state.windows, [id]: { ...win, mode: "min" } },
      };
    });
    playClose();
  },

  toggleMaximise: (id) => {
    set((state) => {
      const win = state.windows[id];
      if (!win) return state;

      if (win.mode === "max") {
        const bounds = win.restoreBounds ?? {
          x: win.x,
          y: win.y,
          w: win.w,
          h: win.h,
        };
        return {
          windows: {
            ...state.windows,
            [id]: { ...win, ...bounds, mode: "normal", restoreBounds: null },
          },
        };
      }

      const { width, height } = viewportSize();
      const { top } = reservedInsets();
      return {
        windows: {
          ...state.windows,
          [id]: {
            ...win,
            mode: "max",
            restoreBounds: { x: win.x, y: win.y, w: win.w, h: win.h },
            x: 0,
            y: top,
            w: width,
            h: height,
          },
        },
      };
    });
  },

  move: (id, x, y) => {
    set((state) => {
      const win = state.windows[id];
      if (!win || win.mode === "max") return state;
      const clamped = clampPosition(x, y, win.w);
      return {
        windows: { ...state.windows, [id]: { ...win, ...clamped } },
      };
    });
  },

  resize: (id, w, h, x, y) => {
    set((state) => {
      const win = state.windows[id];
      if (!win || win.mode === "max") return state;
      const nextX = x ?? win.x;
      const nextY = y ?? win.y;
      const clamped = clampPosition(nextX, nextY, w);
      return {
        windows: { ...state.windows, [id]: { ...win, w, h, ...clamped } },
      };
    });
  },

  cycleFocus: (direction) => {
    const state = get();
    const visible = Object.values(state.windows)
      .filter((w) => w.mode !== "min")
      .sort((a, b) => a.z - b.z);
    if (visible.length < 2) return;
    const currentIndex = visible.findIndex(
      (w) => w.z === Math.max(...visible.map((v) => v.z)),
    );
    const nextIndex =
      (currentIndex + direction + visible.length) % visible.length;
    state.focus(visible[nextIndex].id);
  },

  topWindowId: () => {
    const visible = Object.values(get().windows).filter(
      (w) => w.mode !== "min",
    );
    if (visible.length === 0) return null;
    return visible.reduce((top, w) => (w.z > top.z ? w : top)).id;
  },
}));
