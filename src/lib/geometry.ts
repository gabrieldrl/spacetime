/** A point on the screen, in pixels from the diagram's top left. */
export type Point = { x: number; y: number };

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * The part of the line through `p` along `d` inside a `width` by `height`
 * box, as the range of t in p + t·d, or null if it misses the box.
 */
export function clipLine(p: Point, d: Point, width: number, height: number): [number, number] | null {
  let lo = -Infinity;
  let hi = Infinity;
  for (const [start, step, max] of [
    [p.x, d.x, width],
    [p.y, d.y, height],
  ]) {
    if (Math.abs(step) < 1e-9) {
      if (start < 0 || start > max) return null;
      continue;
    }
    const a = (0 - start) / step;
    const b = (max - start) / step;
    lo = Math.max(lo, Math.min(a, b));
    hi = Math.min(hi, Math.max(a, b));
  }
  return lo < hi ? [lo, hi] : null;
}
