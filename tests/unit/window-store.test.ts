import { beforeEach, describe, expect, it } from "vitest";
import { useWindowStore } from "@/lib/os/window-store";

function reset() {
  useWindowStore.setState({ windows: {}, nextZ: 1, cascadeCount: 0 });
}

describe("window-store", () => {
  beforeEach(reset);

  it("open creates a window for a known app", () => {
    useWindowStore.getState().open("about");
    const windows = useWindowStore.getState().windows;
    expect(Object.keys(windows)).toEqual(["about"]);
    expect(windows.about.mode).toBe("normal");
  });

  it("open silently no-ops for an unknown app id", () => {
    useWindowStore.getState().open("not-a-real-app");
    expect(useWindowStore.getState().windows).toEqual({});
  });

  it("open on a singleton app focuses the existing window instead of duplicating (WM-6)", () => {
    const { open } = useWindowStore.getState();
    open("about");
    open("projects");
    const zBeforeRefocus = useWindowStore.getState().windows.about.z;
    open("about");
    const state = useWindowStore.getState();
    expect(Object.keys(state.windows)).toHaveLength(2);
    expect(state.windows.about.z).toBeGreaterThan(zBeforeRefocus);
  });

  it("new windows cascade (WM-5)", () => {
    const { open } = useWindowStore.getState();
    open("about");
    open("projects");
    const { about, projects } = useWindowStore.getState().windows;
    expect(projects.x).toBeGreaterThan(about.x);
    expect(projects.y).toBeGreaterThan(about.y);
  });

  it("close removes the window", () => {
    const { open, close } = useWindowStore.getState();
    open("about");
    close("about");
    expect(useWindowStore.getState().windows).toEqual({});
  });

  it("focus raises z-order and restores from minimised", () => {
    const { open, focus, minimise } = useWindowStore.getState();
    open("about");
    open("projects");
    minimise("about");
    expect(useWindowStore.getState().windows.about.mode).toBe("min");

    focus("about");
    const state = useWindowStore.getState();
    expect(state.windows.about.mode).toBe("normal");
    expect(state.windows.about.z).toBeGreaterThan(state.windows.projects.z);
  });

  it("minimise sets mode to min without changing bounds", () => {
    const { open, minimise } = useWindowStore.getState();
    open("about");
    const before = useWindowStore.getState().windows.about;
    minimise("about");
    const after = useWindowStore.getState().windows.about;
    expect(after.mode).toBe("min");
    expect(after.x).toBe(before.x);
    expect(after.y).toBe(before.y);
  });

  it("toggleMaximise maximises then restores original bounds", () => {
    const { open, toggleMaximise } = useWindowStore.getState();
    open("about");
    const original = useWindowStore.getState().windows.about;

    toggleMaximise("about");
    const maxed = useWindowStore.getState().windows.about;
    expect(maxed.mode).toBe("max");
    expect(maxed.x).toBe(0);
    expect(maxed.y).toBe(0);

    toggleMaximise("about");
    const restored = useWindowStore.getState().windows.about;
    expect(restored.mode).toBe("normal");
    expect(restored.x).toBe(original.x);
    expect(restored.y).toBe(original.y);
    expect(restored.w).toBe(original.w);
    expect(restored.h).toBe(original.h);
  });

  it("move updates position and clamps on-screen (WM-2)", () => {
    const { open, move } = useWindowStore.getState();
    open("about");
    move("about", 50, 60);
    expect(useWindowStore.getState().windows.about).toMatchObject({
      x: 50,
      y: 60,
    });

    move("about", -100000, -100000);
    const win = useWindowStore.getState().windows.about;
    expect(win.x).toBeGreaterThan(-win.w);
    expect(win.y).toBeGreaterThanOrEqual(0);
  });

  it("move is a no-op while maximised", () => {
    const { open, toggleMaximise, move } = useWindowStore.getState();
    open("about");
    toggleMaximise("about");
    move("about", 999, 999);
    expect(useWindowStore.getState().windows.about).toMatchObject({
      x: 0,
      y: 0,
    });
  });

  it("resize updates size and position together", () => {
    const { open, resize } = useWindowStore.getState();
    open("about");
    resize("about", 300, 200, 10, 20);
    expect(useWindowStore.getState().windows.about).toMatchObject({
      w: 300,
      h: 200,
      x: 10,
      y: 20,
    });
  });

  it("cycleFocus moves focus to the next window and wraps around", () => {
    const { open, cycleFocus, topWindowId } = useWindowStore.getState();
    open("about");
    open("projects");
    open("resume");
    expect(topWindowId()).toBe("resume");

    cycleFocus(1);
    expect(topWindowId()).toBe("about");

    cycleFocus(-1);
    expect(topWindowId()).toBe("resume");
  });

  it("cycleFocus skips minimised windows", () => {
    const { open, minimise, cycleFocus, topWindowId } =
      useWindowStore.getState();
    open("about");
    open("projects");
    open("resume");
    minimise("projects");
    expect(topWindowId()).toBe("resume");

    cycleFocus(1);
    expect(topWindowId()).toBe("about");

    cycleFocus(1);
    expect(topWindowId()).toBe("resume");
  });

  it("topWindowId returns null when nothing is open", () => {
    expect(useWindowStore.getState().topWindowId()).toBeNull();
  });
});
