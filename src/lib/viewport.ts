import { clipLine, type Point } from "./geometry";
import type { SpacetimeEvent } from "./spacetime";

/** Pixels in one unit of x (and of ct, which shares its scale so light runs at 45°), unzoomed. */
export const UNIT = 50;

/** How far the diagram zooms out and in: a quarter, and four times, its starting size. */
export const MIN_ZOOM = 0.25;
export const MAX_ZOOM = 4;

export const clampZoom = (zoom: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));

/**
 * The pan that keeps the point `at` still while zooming from `zoom` to
 * `next`. `pan` and `at` are in pixels from the middle of the diagram.
 */
export function panZoomedAt(pan: Point, zoom: number, next: number, at: Point): Point {
  const k = clampZoom(next) / zoom;
  return { x: at.x - (at.x - pan.x) * k, y: at.y - (at.y - pan.y) * k };
}

/** How close to an event, in pixels, the pointer snaps onto it. */
const SNAP_DISTANCE = 12;

/** Where the diagram is on the screen: its size, where S's origin is, and its scale. */
export type Viewport = { width: number; height: number; origin: Point; unit: number };

export function toScreen(view: Viewport, event: SpacetimeEvent): Point {
  return { x: view.origin.x + event.x * view.unit, y: view.origin.y - event.ct * view.unit };
}

export function toEvent(view: Viewport, point: Point): SpacetimeEvent {
  return { x: (point.x - view.origin.x) / view.unit, ct: (view.origin.y - point.y) / view.unit };
}

/**
 * The event at `point`: one of `targets` when it's within a few pixels of
 * it, and otherwise rounded to `step` units so placed values stay tidy.
 */
export function snapEvent(view: Viewport, point: Point, targets: SpacetimeEvent[] = [], step = 0.1): SpacetimeEvent {
  for (const target of targets) {
    const at = toScreen(view, target);
    if (Math.hypot(at.x - point.x, at.y - point.y) < SNAP_DISTANCE) return target;
  }
  const event = toEvent(view, point);
  const per = Math.round(1 / step);
  return { x: Math.round(event.x * per) / per, ct: Math.round(event.ct * per) / per };
}

/**
 * The part of the line through `through` along `direction` (both in S) that's
 * in view, in pixels. `to` is where it leaves the view going the positive way;
 * `ahead` says whether that end is past `through`, so the positive half shows,
 * and only then is `to` pulled back by `inset` pixels to leave room for an arrowhead.
 */
export function lineInView(view: Viewport, through: SpacetimeEvent, direction: SpacetimeEvent, inset = 0) {
  const p = toScreen(view, through);
  // Screen y runs down, so up in ct is −y.
  const d = { x: direction.x, y: -direction.ct };
  const range = clipLine(p, d, view.width, view.height);
  if (!range) return null;
  const [start, end] = range;
  const ahead = end > 0;
  const stop = ahead ? end - inset / Math.hypot(d.x, d.y) : end;
  if (stop <= start) return null;
  const at = (t: number): Point => ({ x: p.x + d.x * t, y: p.y + d.y * t });
  return { from: at(start), to: at(stop), ahead };
}
