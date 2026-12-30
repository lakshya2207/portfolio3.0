// Converts a perfect-freehand stroke outline (a dense polygon of [x, y]
// points) into an SVG path. The outline is already smooth and dense, so
// straight segments between its points render as a smooth stroke shape.
export function getSvgPathFromStroke(points: number[][]): string {
  if (points.length === 0) {
    return "";
  }
  const [first, ...rest] = points;
  const segments = rest.map(([x, y]) => `L ${x} ${y}`);
  return `M ${first[0]} ${first[1]} ${segments.join(" ")} Z`;
}

// Drops points that are too close to the previous kept point, so a fast
// pointermove burst doesn't record far more points than the stroke's shape
// needs (SRS 8.3: "Simplify points on the client").
export function simplifyPoints(
  points: readonly (readonly [number, number, number])[],
  minDistance = 2,
): [number, number, number][] {
  if (points.length <= 2) {
    return points.map((p) => [...p]);
  }
  const result: [number, number, number][] = [[...points[0]]];
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = result[result.length - 1];
    const [x, y, pressure] = points[i];
    const distance = Math.hypot(x - px, y - py);
    if (distance >= minDistance) {
      result.push([x, y, pressure]);
    }
  }
  result.push([...points[points.length - 1]]);
  return result;
}
