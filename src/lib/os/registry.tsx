import { lazy, type ComponentType, type LazyExoticComponent, type ReactNode } from "react";
import {
  FaCode,
  FaCog,
  FaEnvelope,
  FaEnvelopeOpenText,
  FaFileAlt,
  FaFilm,
  FaGlobe,
  FaHandshake,
  FaLaptopCode,
  FaMusic,
  FaPalette,
  FaPenNib,
  FaRegUser,
  FaTerminal,
} from "react-icons/fa";
import { HiOutlineHandRaised } from "react-icons/hi2";

export interface AppProps {
  windowId: string;
}

export interface AppDefinition {
  id: string; // also the URL slug
  title: string;
  icon: ReactNode;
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
    icon: <HiOutlineHandRaised aria-hidden="true" />,
    component: () => import("@/components/apps/welcome"),
    defaultSize: { width: 420, height: 320 },
    minSize: { width: 320, height: 240 },
    singleton: true,
    hidden: true,
  },
  {
    id: "about",
    title: "About",
    icon: <FaRegUser aria-hidden="true" />,
    component: () => import("@/components/apps/about"),
    defaultSize: { width: 560, height: 480 },
    minSize: { width: 320, height: 320 },
    singleton: true,
  },
  {
    id: "projects",
    title: "Projects",
    icon: <FaLaptopCode aria-hidden="true" />,
    component: () => import("@/components/apps/projects"),
    defaultSize: { width: 720, height: 540 },
    minSize: { width: 400, height: 320 },
    singleton: true,
  },
  {
    id: "resume",
    title: "Resume",
    icon: <FaFileAlt aria-hidden="true" />,
    component: () => import("@/components/apps/resume"),
    defaultSize: { width: 640, height: 600 },
    minSize: { width: 360, height: 400 },
    singleton: true,
  },
  {
    id: "code",
    title: "Code",
    icon: <FaCode aria-hidden="true" />,
    component: () => import("@/components/apps/code"),
    defaultSize: { width: 720, height: 540 },
    minSize: { width: 400, height: 320 },
    singleton: true,
  },
  {
    id: "contact",
    title: "Contact",
    icon: <FaEnvelope aria-hidden="true" />,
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
    icon: <FaMusic aria-hidden="true" />,
    component: () => import("@/components/apps/music"),
    defaultSize: { width: 440, height: 560 },
    minSize: { width: 340, height: 420 },
    singleton: true,
  },
  {
    id: "sketchbook",
    title: "Sketchbook",
    icon: <FaPenNib aria-hidden="true" />,
    component: () => import("@/components/apps/sketchbook"),
    defaultSize: { width: 680, height: 560 },
    minSize: { width: 400, height: 320 },
    singleton: true,
    hidden: true,
  },
  {
    id: "reels",
    title: "Reels",
    icon: <FaFilm aria-hidden="true" />,
    component: () => import("@/components/apps/reels"),
    defaultSize: { width: 680, height: 560 },
    minSize: { width: 400, height: 320 },
    singleton: true,
    hidden: true,
  },
  {
    id: "paint",
    title: "Paint",
    icon: <FaPalette aria-hidden="true" />,
    component: () => import("@/components/apps/paint"),
    defaultSize: { width: 640, height: 520 },
    minSize: { width: 400, height: 360 },
    singleton: true,
  },
  {
    id: "collab",
    title: "Collab With Me",
    icon: <FaHandshake aria-hidden="true" />,
    component: () => import("@/components/apps/collab"),
    defaultSize: { width: 480, height: 520 },
    minSize: { width: 320, height: 400 },
    singleton: true,
    hidden: true,
  },
  {
    id: "gallery",
    title: "Visitors' Gallery",
    icon: <FaEnvelopeOpenText aria-hidden="true" />,
    component: () => import("@/components/apps/gallery"),
    defaultSize: { width: 720, height: 560 },
    minSize: { width: 400, height: 320 },
    singleton: true,
  },
  {
    id: "browser",
    title: "Browser",
    icon: <FaGlobe aria-hidden="true" />,
    component: () => import("@/components/apps/browser"),
    defaultSize: { width: 720, height: 560 },
    minSize: { width: 400, height: 320 },
    singleton: true,
  },
  {
    id: "terminal",
    title: "Terminal",
    icon: <FaTerminal aria-hidden="true" />,
    component: () => import("@/components/apps/terminal"),
    defaultSize: { width: 600, height: 420 },
    minSize: { width: 360, height: 280 },
    singleton: true,
  },
  {
    id: "files",
    title: "Files",
    // Kept as an emoji at the owner's request (2027-01-01) — every other
    // app icon is a react-icon, this one alone stays the folder emoji.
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
    icon: <FaCog aria-hidden="true" />,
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
