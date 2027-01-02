import { lazy, type ComponentType, type LazyExoticComponent } from "react";

export interface AppProps {
  windowId: string;
}

export interface AppDefinition {
  id: string; // also the URL slug
  title: string;
  icon: string;
  component: () => Promise<{ default: ComponentType<AppProps> }>;
  defaultSize: { width: number; height: number };
  minSize: { width: number; height: number };
  singleton: boolean;
  /** Not shown as a desktop icon or in the Start menu, but still open-able by id. */
  hidden?: boolean;
}

export const APP_REGISTRY: AppDefinition[] = [
  {
    id: "welcome",
    title: "Welcome",
    icon: "👋",
    component: () => import("@/components/apps/welcome"),
    defaultSize: { width: 420, height: 320 },
    minSize: { width: 320, height: 240 },
    singleton: true,
    hidden: true,
  },
  {
    id: "about",
    title: "About",
    icon: "👤",
    component: () => import("@/components/apps/about"),
    defaultSize: { width: 560, height: 480 },
    minSize: { width: 320, height: 320 },
    singleton: true,
  },
  {
    id: "map",
    title: "Map",
    icon: "🗺️",
    component: () => import("@/components/apps/map"),
    defaultSize: { width: 640, height: 520 },
    minSize: { width: 380, height: 320 },
    singleton: true,
  },
  {
    id: "projects",
    title: "Projects",
    icon: "👨‍💻",
    component: () => import("@/components/apps/projects"),
    defaultSize: { width: 720, height: 540 },
    minSize: { width: 400, height: 320 },
    singleton: true,
  },
  {
    id: "resume",
    title: "Resume",
    icon: "🗃️",
    component: () => import("@/components/apps/resume"),
    defaultSize: { width: 640, height: 600 },
    minSize: { width: 360, height: 400 },
    singleton: true,
  },
  {
    id: "sheets",
    title: "Sheets",
    icon: "📊",
    component: () => import("@/components/apps/sheets"),
    defaultSize: { width: 720, height: 540 },
    minSize: { width: 420, height: 320 },
    singleton: true,
  },
  {
    id: "code",
    title: "Code",
    icon: "💻",
    component: () => import("@/components/apps/code"),
    defaultSize: { width: 720, height: 540 },
    minSize: { width: 400, height: 320 },
    singleton: true,
  },
  {
    id: "contact",
    title: "Contact",
    icon: "🔎",
    component: () => import("@/components/apps/contact"),
    defaultSize: { width: 480, height: 440 },
    minSize: { width: 320, height: 320 },
    singleton: true,
  },
  {
    // Pulled forward from the otherwise-deferred Phase 4 (Creator side) as
    // a single Spotify-embed app, ahead of the rest of that phase.
    id: "music",
    title: "Music",
    icon: "🎵",
    component: () => import("@/components/apps/music"),
    defaultSize: { width: 440, height: 560 },
    minSize: { width: 340, height: 420 },
    singleton: true,
  },
  {
    id: "sketchbook",
    title: "Sketchbook",
    icon: "🖼️",
    component: () => import("@/components/apps/sketchbook"),
    defaultSize: { width: 680, height: 560 },
    minSize: { width: 400, height: 320 },
    singleton: true,
    hidden: true,
  },
  {
    id: "reels",
    title: "Reels",
    icon: "🎬",
    component: () => import("@/components/apps/reels"),
    defaultSize: { width: 680, height: 560 },
    minSize: { width: 400, height: 320 },
    singleton: true,
    // No real reel links exist yet (content/reels.ts is an empty
    // TODO_OWNER array) — hidden again until there's something to show.
    hidden: true,
  },
  {
    id: "paint",
    title: "Paint",
    icon: "🎨",
    component: () => import("@/components/apps/paint"),
    defaultSize: { width: 640, height: 520 },
    minSize: { width: 400, height: 360 },
    singleton: true,
  },
  {
    id: "photo-editor",
    title: "Photo Editor",
    icon: "🖌️",
    component: () => import("@/components/apps/photo-editor"),
    defaultSize: { width: 900, height: 620 },
    minSize: { width: 480, height: 360 },
    singleton: true,
  },
  {
    id: "collab",
    title: "Collab With Me",
    icon: "🤝",
    component: () => import("@/components/apps/collab"),
    defaultSize: { width: 480, height: 520 },
    minSize: { width: 320, height: 400 },
    singleton: true,
    hidden: true,
  },
  {
    id: "gallery",
    title: "Visitors' Gallery",
    icon: "💌",
    component: () => import("@/components/apps/gallery"),
    defaultSize: { width: 720, height: 560 },
    minSize: { width: 400, height: 320 },
    singleton: true,
  },
  {
    id: "browser",
    title: "Browser",
    icon: "🌐",
    component: () => import("@/components/apps/browser"),
    defaultSize: { width: 720, height: 560 },
    minSize: { width: 400, height: 320 },
    singleton: true,
  },
  {
    id: "terminal",
    title: "Terminal",
    icon: "⌨️",
    component: () => import("@/components/apps/terminal"),
    defaultSize: { width: 600, height: 420 },
    minSize: { width: 360, height: 280 },
    singleton: true,
  },
  {
    id: "files",
    title: "Files",
    icon: "📁",
    component: () => import("@/components/apps/files"),
    defaultSize: { width: 560, height: 440 },
    minSize: { width: 360, height: 320 },
    singleton: true,
    // Hidden for now at the owner's request (2026-12-31) — still open-able
    // by id, just not shown as a desktop icon/Start entry/dock slot.
    hidden: true,
  },
  {
    id: "settings",
    title: "Settings",
    icon: "⚙️",
    component: () => import("@/components/apps/settings"),
    defaultSize: { width: 480, height: 480 },
    minSize: { width: 340, height: 360 },
    singleton: true,
  },
];

export function getApp(id: string): AppDefinition | undefined {
  return APP_REGISTRY.find((app) => app.id === id);
}

export function getDesktopApps(): AppDefinition[] {
  return APP_REGISTRY.filter((app) => !app.hidden);
}

// React.lazy() must be called once per component, not on every render
// (it creates a new component type each call), so these are built once
// here; Window/MobileShell index into this object directly rather than
// calling a lookup function, so the component reference they render is
// unambiguously stable across renders.
export const LAZY_APP_COMPONENTS: Record<
  string,
  LazyExoticComponent<ComponentType<AppProps>>
> = Object.fromEntries(
  APP_REGISTRY.map((app) => [app.id, lazy(app.component)]),
);
