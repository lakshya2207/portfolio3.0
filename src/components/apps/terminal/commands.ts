import { APP_REGISTRY, getApp } from "@/lib/os/registry";
import type { ThemeName } from "@/lib/os/settings-store";

export const COMMAND_NAMES = [
  "help",
  "about",
  "projects",
  "open",
  "resume",
  "contact",
  "hire",
  "theme",
  "clear",
] as const;

export type TerminalAction =
  | { type: "open"; appId: string }
  | { type: "set-theme"; theme: ThemeName }
  | { type: "clear" }
  | { type: "easter-egg" };

export interface TerminalResult {
  lines: string[];
  action?: TerminalAction;
}

const HELP_LINES = [
  "help               list these commands",
  "about              open About",
  "projects           open Projects",
  "open <app>         open an app by id",
  "resume             open Resume",
  "contact            open Contact",
  "hire               open Contact (full-time / contract work)",
  "theme <name>       switch theme (panes, orchard)",
  "clear              clear this screen",
];

const THEME_NAMES = ["panes", "orchard"] as const;

/** Splits on whitespace; empty input yields []. No shell parsing, no eval. */
function tokenize(input: string): string[] {
  return input.trim().length === 0 ? [] : input.trim().split(/\s+/);
}

export function runTerminalCommand(rawInput: string): TerminalResult {
  const tokens = tokenize(rawInput);
  if (tokens.length === 0) {
    return { lines: [] };
  }
  const [name, ...args] = tokens;
  const command = name.toLowerCase();

  switch (command) {
    case "help":
      return { lines: HELP_LINES };

    case "clear":
      return { lines: [], action: { type: "clear" } };

    case "about":
      return { lines: ["Opening About…"], action: { type: "open", appId: "about" } };

    case "projects":
      return {
        lines: ["Opening Projects…"],
        action: { type: "open", appId: "projects" },
      };

    case "resume":
      return { lines: ["Opening Resume…"], action: { type: "open", appId: "resume" } };

    case "contact":
      return {
        lines: ["Opening Contact…"],
        action: { type: "open", appId: "contact" },
      };

    case "hire":
      return {
        lines: ["Opening Contact — ask about full-time or contract work there."],
        action: { type: "open", appId: "contact" },
      };

    case "open": {
      const appId = args[0]?.toLowerCase();
      if (!appId) {
        return { lines: ["Usage: open <app>. Type `help` for app names."] };
      }
      const app = getApp(appId);
      if (!app) {
        return { lines: [`No app called "${appId}". Type \`help\`.`] };
      }
      return { lines: [`Opening ${app.title}…`], action: { type: "open", appId: app.id } };
    }

    case "theme": {
      const name = args[0]?.toLowerCase();
      if (name === "panes" || name === "orchard") {
        return {
          lines: [`Switching to ${name === "panes" ? "Panes" : "Orchard"}…`],
          action: { type: "set-theme", theme: name },
        };
      }
      return { lines: ["Usage: theme <panes|orchard>."] };
    }

    // A deliberately undocumented easter egg: not in COMMAND_NAMES, HELP_LINES
    // or tab completion, so it only turns up for someone who actually types it.
    case "sudo":
      return {
        lines: ["Permission denied: you're a visitor here, not root. 🍪"],
        action: { type: "easter-egg" },
      };

    default:
      return { lines: [`Command not found: ${command}. Type \`help\` for a list.`] };
  }
}

/**
 * Tab completion. Returns the completed full input, or null when there's no
 * single unambiguous match (so the caller leaves the input untouched).
 */
export function completeTerminalInput(input: string): string | null {
  const tokens = input.split(/\s+/);

  if (tokens.length <= 1) {
    const prefix = (tokens[0] ?? "").toLowerCase();
    if (prefix.length === 0) {
      return null;
    }
    const matches = COMMAND_NAMES.filter((name) => name.startsWith(prefix));
    return matches.length === 1 ? matches[0] : null;
  }

  const command = tokens[0].toLowerCase();
  const prefix = (tokens[1] ?? "").toLowerCase();

  if (command === "open") {
    const matches = APP_REGISTRY.map((app) => app.id).filter((id) =>
      id.startsWith(prefix),
    );
    return matches.length === 1 ? `open ${matches[0]}` : null;
  }

  if (command === "theme") {
    const matches = THEME_NAMES.filter((name) => name.startsWith(prefix));
    return matches.length === 1 ? `theme ${matches[0]}` : null;
  }

  return null;
}
