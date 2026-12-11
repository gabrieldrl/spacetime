import { isGalilean } from "./kinematics";
import type { Axis } from "./items";
import type { SpacetimeEvent } from "./spacetime";

/** A straight line in spacetime: through an event, along a direction, both in S. */
export type Line = { through: SpacetimeEvent; direction: SpacetimeEvent };

/**
 * The direction of a frame's axis in S: a frame moving at β has its time
 * axis along (β, 1) and its space axis along (1, β). A line along the time
 * axis is something at rest in that frame; along the space axis, a set of
 * events that frame says happen at the same time.
 */
export const axisDirection = (beta: number, axis: Axis): SpacetimeEvent =>
  axis === "time" ? { x: beta, ct: 1 } : { x: 1, ct: isGalilean() ? 0 : beta };

/** Where two lines meet, or null if they're parallel. */
export function intersect(a: Line, b: Line): SpacetimeEvent | null {
  // a.through + t·a.direction = b.through + s·b.direction, solved for t.
  const det = a.direction.x * -b.direction.ct - a.direction.ct * -b.direction.x;
  if (Math.abs(det) < 1e-9) return null;
  const rx = b.through.x - a.through.x;
  const rct = b.through.ct - a.through.ct;
  const t = (rx * -b.direction.ct - rct * -b.direction.x) / det;
  return { x: a.through.x + t * a.direction.x, ct: a.through.ct + t * a.direction.ct };
}
