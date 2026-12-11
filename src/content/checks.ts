import { eventAt, type World } from "@/engine";
import type { MarkedEvent } from "@/engine/model/event";
import type { Frame } from "@/engine/model/frame";
import type { SpacetimeEvent } from "@/lib/spacetime";

// What construction checks read from the world. Each looks at what's there,
// so any way of building the right thing counts.

/** How close counts as "at" a point, in diagram units. */
export const CLOSE = 0.08;

/** The visible events you've added (not the activity's own), with where each is. */
export function addedEvents(world: World, given: string[] = []) {
  return world.scene.events.flatMap((e) => {
    const at = eventAt(world.scene, e);
    return e.visible && at && !given.includes(e.id) ? [{ event: e, at }] : [];
  });
}

/** A visible event within `CLOSE` of `target`. */
export function eventNear(world: World, target: SpacetimeEvent, tolerance = CLOSE): MarkedEvent | undefined {
  return world.scene.events.find((e) => {
    const at = eventAt(world.scene, e);
    return e.visible && at && Math.abs(at.x - target.x) <= tolerance && Math.abs(at.ct - target.ct) <= tolerance;
  });
}

/** Where a frame's ct′ axis, its worldline, crosses ct = 0 in S: x = x0 + β·ct. */
export const worldlineX0 = (frame: Pick<Frame, "beta" | "origin">) => frame.origin.x - frame.beta * frame.origin.ct;

/** Visible frames you've added, at rest in none of the given frames. */
export const addedFrames = (world: World, given: string[] = []) =>
  world.scene.frames.filter((f) => f.visible && !given.includes(f.id));

/**
 * The worldlines of things at rest in S that you've drawn: lines parallel to
 * S's time axis, by the x they stand at.
 */
export function restLinesInS(world: World) {
  return world.scene.lines.flatMap((line) => {
    if (line.light || line.axis !== "time" || line.frameId !== "s" || !line.visible) return [];
    const through = world.scene.events.find((e) => e.id === line.through);
    const at = through && eventAt(world.scene, through);
    return at ? [{ line, x: at.x }] : [];
  });
}
