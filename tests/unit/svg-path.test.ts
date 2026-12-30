import { describe, expect, it } from "vitest";
import {
  getSvgPathFromStroke,
  simplifyPoints,
} from "@/components/apps/gallery/svg-path";

describe("getSvgPathFromStroke", () => {
  it("returns an empty string for no points", () => {
    expect(getSvgPathFromStroke([])).toBe("");
  });

  it("starts with M at the first point", () => {
    const path = getSvgPathFromStroke([
      [0, 0],
      [10, 0],
      [10, 10],
    ]);
    expect(path.startsWith("M 0 0")).toBe(true);
  });

  it("ends closed with Z", () => {
    const path = getSvgPathFromStroke([
      [0, 0],
      [10, 0],
    ]);
    expect(path.endsWith("Z")).toBe(true);
  });

  it("includes a line command for every remaining point", () => {
    const path = getSvgPathFromStroke([
      [0, 0],
      [10, 0],
      [10, 10],
    ]);
    expect(path).toBe("M 0 0 L 10 0 L 10 10 Z");
  });
});

describe("simplifyPoints", () => {
  it("keeps all points when there are 2 or fewer", () => {
    const points = [
      [0, 0, 0.5],
      [1, 1, 0.5],
    ] as const;
    expect(simplifyPoints(points)).toHaveLength(2);
  });

  it("drops points closer than the minimum distance", () => {
    const points = [
      [0, 0, 0.5],
      [0.1, 0, 0.5],
      [0.2, 0, 0.5],
      [10, 0, 0.5],
    ] as const;
    const result = simplifyPoints(points, 2);
    expect(result).toEqual([
      [0, 0, 0.5],
      [10, 0, 0.5],
    ]);
  });

  it("always keeps the first and last point", () => {
    const points = [
      [0, 0, 0.5],
      [0.1, 0, 0.5],
      [0.2, 0, 0.5],
    ] as const;
    const result = simplifyPoints(points, 1000);
    expect(result[0]).toEqual([0, 0, 0.5]);
    expect(result[result.length - 1]).toEqual([0.2, 0, 0.5]);
  });
});
