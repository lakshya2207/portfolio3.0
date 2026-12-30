import { describe, expect, it } from "vitest";
import {
  completeTerminalInput,
  runTerminalCommand,
} from "@/components/apps/terminal/commands";

describe("runTerminalCommand", () => {
  it("returns no output for empty or whitespace-only input", () => {
    expect(runTerminalCommand("")).toEqual({ lines: [] });
    expect(runTerminalCommand("   ")).toEqual({ lines: [] });
  });

  it("help lists the commands", () => {
    const result = runTerminalCommand("help");
    expect(result.action).toBeUndefined();
    expect(result.lines.join(" ")).toContain("open <app>");
  });

  it("is case-insensitive on the command name", () => {
    expect(runTerminalCommand("HELP").lines).toEqual(
      runTerminalCommand("help").lines,
    );
  });

  it("clear requests a clear action", () => {
    expect(runTerminalCommand("clear")).toEqual({
      lines: [],
      action: { type: "clear" },
    });
  });

  it.each([
    ["about", "about"],
    ["projects", "projects"],
    ["resume", "resume"],
    ["contact", "contact"],
    ["hire", "contact"],
  ])("%s opens the %s app", (command, appId) => {
    const result = runTerminalCommand(command);
    expect(result.action).toEqual({ type: "open", appId });
  });

  it("open <app> opens a known app by id", () => {
    const result = runTerminalCommand("open terminal");
    expect(result.action).toEqual({ type: "open", appId: "terminal" });
  });

  it("open <app> works for a hidden (Phase 4) app", () => {
    const result = runTerminalCommand("open music");
    expect(result.action).toEqual({ type: "open", appId: "music" });
  });

  it("open with no app name shows usage, no action", () => {
    const result = runTerminalCommand("open");
    expect(result.action).toBeUndefined();
    expect(result.lines[0]).toMatch(/usage/i);
  });

  it("open with an unknown app name reports it, no action", () => {
    const result = runTerminalCommand("open doesnotexist");
    expect(result.action).toBeUndefined();
    expect(result.lines[0]).toContain("doesnotexist");
  });

  it("theme panes confirms and sets the theme", () => {
    const result = runTerminalCommand("theme panes");
    expect(result.action).toEqual({ type: "set-theme", theme: "panes" });
  });

  it("theme orchard explains it isn't available yet, no action", () => {
    const result = runTerminalCommand("theme orchard");
    expect(result.action).toBeUndefined();
    expect(result.lines[0]).toMatch(/later phase/i);
  });

  it("theme with an unknown name shows usage, no action", () => {
    const result = runTerminalCommand("theme nope");
    expect(result.action).toBeUndefined();
    expect(result.lines[0]).toMatch(/usage/i);
  });

  it("an unknown command is reported, no action", () => {
    const result = runTerminalCommand("frobnicate");
    expect(result.action).toBeUndefined();
    expect(result.lines[0]).toContain("frobnicate");
  });

  it("never executes arbitrary input (no eval-style command exists)", () => {
    const result = runTerminalCommand("1 + 1");
    expect(result.action).toBeUndefined();
    expect(result.lines[0]).toContain("Command not found");
  });
});

describe("completeTerminalInput", () => {
  it("completes a unique command-name prefix", () => {
    expect(completeTerminalInput("hel")).toBe("help");
    expect(completeTerminalInput("proj")).toBe("projects");
  });

  it("returns null for an ambiguous prefix", () => {
    // "c" matches both "contact" and "clear".
    expect(completeTerminalInput("c")).toBeNull();
  });

  it("returns null for an empty input", () => {
    expect(completeTerminalInput("")).toBeNull();
  });

  it("returns null when nothing matches", () => {
    expect(completeTerminalInput("zz")).toBeNull();
  });

  it("completes an app id after 'open '", () => {
    expect(completeTerminalInput("open term")).toBe("open terminal");
  });

  it("completes a theme name after 'theme '", () => {
    expect(completeTerminalInput("theme pa")).toBe("theme panes");
    expect(completeTerminalInput("theme or")).toBe("theme orchard");
  });

  it("returns null for an ambiguous app id after 'open '", () => {
    // Nothing should collide today, but an empty prefix matches every app.
    expect(completeTerminalInput("open ")).toBeNull();
  });
});
