import { sameItem, type ItemRef, type LineRef } from "@/lib/items";
import { axisDirection, intersect, type Line } from "@/lib/lines";
import { originWorldline, worldlineAt, type Inertial } from "@/lib/lorentz";
import type { SpacetimeEvent } from "@/lib/spacetime";
import { eventDisplayName, type EventPlacement, type MarkedEvent } from "./model/event";
import { FRAME_S, axisLabels, frameColor, frameDisplayName, type Frame } from "./model/frame";
import { LIGHT_COLOR, lineDisplayName, type GuideLine } from "./model/line";
import type { Scene, World } from "./world";

// Reading the world: where things are, what they're called and how they
// look. Points, lines and axes depend on each other, so these call each
// other. None changes anything.

/** How deep a chain of points and lines built on each other may go, so a loop can't hang it. */
const MAX_DEPTH = 32;

/** A line points can be pinned to: a frame's axis or a drawn line, and where it runs. */
export type SnapLine = { ref: LineRef; line: Line };

/** A frame by id, S included. */
export const frameById = (scene: Scene, id: string): Frame | undefined =>
  id === FRAME_S.id ? FRAME_S : scene.frames.find((f) => f.id === id);

export const eventById = (scene: Scene, id: string) => scene.events.find((e) => e.id === id);
export const lineById = (scene: Scene, id: string) => scene.lines.find((l) => l.id === id);
export const measurementById = (scene: Scene, id: string) => scene.measurements.find((m) => m.id === id);

/** Where a placement puts a point, or null if it's pinned where two parallel lines would cross. */
export function placeAt(scene: Scene, place: EventPlacement, depth = 0): SpacetimeEvent | null {
  if (place.type === "free") return place.at;
  if (depth > MAX_DEPTH) return null;
  const a = lineOf(scene, place.a, depth + 1);
  const b = lineOf(scene, place.b, depth + 1);
  return a && b ? intersect(a, b) : null;
}

export const eventAt = (scene: Scene, event: MarkedEvent) => placeAt(scene, event.place);

/** Where a drawn line runs: through its point, along its frame's axis or as light. */
export function lineGeometry(scene: Scene, line: GuideLine, depth = 0): Line | null {
  const through = eventById(scene, line.through);
  const at = through && placeAt(scene, through.place, depth + 1);
  if (!at) return null;
  if (line.light) return { through: at, direction: { x: line.light === "right" ? 1 : -1, ct: 1 } };
  const frame = frameById(scene, line.frameId);
  return frame ? { through: at, direction: axisDirection(frame.beta, line.axis) } : null;
}

export function lineOf(scene: Scene, ref: LineRef, depth = 0): Line | null {
  if (ref.kind === "axis") {
    const frame = frameById(scene, ref.frameId);
    return frame ? { through: frame.origin, direction: axisDirection(frame.beta, ref.axis) } : null;
  }
  const line = lineById(scene, ref.id);
  return line ? lineGeometry(scene, line, depth) : null;
}

/** Every line a point can be pinned where two cross: S's axes, and every shown frame's axes and line. */
export function snapLines(scene: Scene): SnapLine[] {
  const axes = [FRAME_S, ...scene.frames.filter((f) => f.visible)].flatMap((frame) =>
    (["time", "space"] as const).map((axis): LineRef => ({ kind: "axis", frameId: frame.id, axis })),
  );
  const drawn = scene.lines.filter((l) => l.visible).map((l): LineRef => ({ kind: "line", id: l.id }));
  return [...axes, ...drawn].flatMap((ref) => {
    const line = lineOf(scene, ref);
    return line ? [{ ref, line }] : [];
  });
}

/** What a line or axis is called: "L₁", or "the x′ axis (Rocket)". */
export function lineRefName(scene: Scene, ref: LineRef): string {
  if (ref.kind === "line") {
    const line = lineById(scene, ref.id);
    return line ? lineDisplayName(line) : "?";
  }
  const frame = frameById(scene, ref.frameId);
  if (!frame) return "?";
  const axis = `the ${axisLabels(frame.n)[ref.axis]} axis`;
  return frame.name?.trim() ? `${axis} (${frame.name.trim()})` : axis;
}

export const lineColor = (scene: Scene, line: GuideLine) =>
  line.light ? LIGHT_COLOR : frameColor(frameById(scene, line.frameId)?.n ?? 0);

/** What a line is parallel to, in short: "∥ ct″", or "light →". */
export function describeLine(scene: Scene, line: GuideLine) {
  if (line.light) return line.light === "right" ? "light →" : "light ←";
  const frame = frameById(scene, line.frameId);
  return frame ? `∥ ${axisLabels(frame.n)[line.axis]}` : "";
}

export function nameOf(scene: Scene, item: ItemRef): string {
  switch (item.kind) {
    case "frame": {
      const frame = frameById(scene, item.id);
      return frame ? frameDisplayName(frame) : "?";
    }
    case "event": {
      const event = eventById(scene, item.id);
      return event ? eventDisplayName(event) : "?";
    }
    case "line":
      return lineRefName(scene, { kind: "line", id: item.id });
    case "measurement": {
      const m = measurementById(scene, item.id);
      return m ? `${nameOf(scene, m.a)} ↔ ${nameOf(scene, m.b)}` : "?";
    }
  }
}

/**
 * Where `item` is, as an event in S, at time `tau` in `observer`: a point
 * is where it is, and a frame's object is wherever it's got to by then.
 */
export function resolve(scene: Scene, item: ItemRef, observer: Inertial, tau: number): SpacetimeEvent | null {
  if (item.kind === "event") {
    const event = eventById(scene, item.id);
    return event ? eventAt(scene, event) : null;
  }
  if (item.kind === "frame") {
    const frame = frameById(scene, item.id);
    return frame ? worldlineAt(observer, originWorldline(frame), tau) : null;
  }
  return null;
}

/** The frame time is kept in, S unless another (that still exists) is chosen. */
export const observerOf = (world: World): Frame => frameById(world.scene, world.clock.observerId) ?? FRAME_S;

/** Where `item` is now, in the world's own time. */
export const resolveNow = (world: World, item: ItemRef) =>
  resolve(world.scene, item, observerOf(world), world.clock.tau);

export const isSelected = (world: World, item: ItemRef) => sameItem(world.view.selection, item);

/** The measurement between `a` and `b`, either way round, if there is one. */
export const measurementBetween = (scene: Scene, a: ItemRef, b: ItemRef) =>
  scene.measurements.find((m) => (sameItem(m.a, a) && sameItem(m.b, b)) || (sameItem(m.a, b) && sameItem(m.b, a)));
