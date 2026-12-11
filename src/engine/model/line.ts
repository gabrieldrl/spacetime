import type { Axis } from "@/lib/items";
import { nextFree, subscript } from "@/lib/naming";

/** The colour light is drawn in, everywhere. */
export const LIGHT_COLOR = "var(--light)";

/** Which way light heads along a light line: towards +x or towards −x. */
export type LightHeading = "right" | "left";

/**
 * A straight line through a point, parallel to one of a frame's axes, or at
 * 45° as light. Parallel to a time axis, it's the worldline of something at
 * rest in that frame, such as a finish line. Parallel to a space axis, it's
 * every event that frame says happens at the same time as the point. As
 * light, it's the path of a light pulse through the point, the same in every
 * frame. Named L₁, L₂ and on.
 */
export type GuideLine = {
  id: string;
  n: number;
  /** The id of the event it goes through. */
  through: string;
  /** The frame whose axis it's parallel to ("s" for S). */
  frameId: string;
  axis: Axis;
  /** Set for a light line, which then ignores `frameId` and `axis`. */
  light?: LightHeading;
  visible: boolean;
  name?: string;
};

export const lineName = (n: number) => `L${subscript(n)}`;

export const lineDisplayName = (line: GuideLine) => line.name?.trim() || lineName(line.n);

/** A new line through the event `through`, at rest in S to start with. */
export function newLine(lines: GuideLine[], through: string, id: string = crypto.randomUUID()): GuideLine {
  return { id, n: nextFree(lines.map((line) => line.n)), through, frameId: "s", axis: "time", visible: true };
}
