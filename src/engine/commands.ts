import { clamp, type Point } from "@/lib/geometry";
import { sameItem, type ItemRef, type LineRef } from "@/lib/items";
import type { Relativity } from "@/lib/kinematics";
import type { UnitSystem } from "@/lib/units";
import { clampZoom, panZoomedAt } from "@/lib/viewport";
import type { MarkedEvent } from "./model/event";
import type { Frame, FrameChange } from "./model/frame";
import type { GuideLine } from "./model/line";
import type { Measurement } from "./model/measurement";
import { eventAt } from "./queries";
import type { Scene, TimeRange, World } from "./world";

// Changing the world. Every change the app makes is one of these: each takes
// a world and returns the next one, leaving the old one as it was. They
// don't make ids or read the clock, so the same command on the same world
// always gives the same result. `actions.ts` binds them to a store.

type Collection = { [K in keyof Scene]: Scene[K][number] };
type Kind = ItemRef["kind"];
const COLLECTION = { frame: "frames", event: "events", line: "lines", measurement: "measurements" } as const;

const withScene = (world: World, scene: Partial<Scene>): World => ({ ...world, scene: { ...world.scene, ...scene } });

function add<K extends keyof Scene>(world: World, key: K, item: Collection[K]): World {
  return withScene(world, { [key]: [...world.scene[key], item] } as Partial<Scene>);
}

function update<K extends keyof Scene>(world: World, key: K, id: string, change: Partial<Collection[K]>): World {
  const items = (world.scene[key] as Collection[K][]).map((item) => (item.id === id ? { ...item, ...change } : item));
  return withScene(world, { [key]: items } as Partial<Scene>);
}

// The scene.

export const addFrame = (world: World, frame: Frame) => add(world, "frames", frame);
export const updateFrame = (world: World, id: string, change: FrameChange) => update(world, "frames", id, change);
export const addEvent = (world: World, event: MarkedEvent) => add(world, "events", event);
export const updateEvent = (world: World, id: string, change: Partial<MarkedEvent>) =>
  update(world, "events", id, change);
export const addLine = (world: World, line: GuideLine) => add(world, "lines", line);
export const updateLine = (world: World, id: string, change: Partial<GuideLine>) => update(world, "lines", id, change);
export const addMeasurement = (world: World, measurement: Measurement) => add(world, "measurements", measurement);

export const setVisible = (world: World, item: ItemRef, visible: boolean) =>
  update(world, COLLECTION[item.kind as Kind], item.id, { visible });

/** Puts back a whole scene, as kept from before, for undo. */
export const restoreScene = (world: World, scene: Scene): World => ({ ...world, scene });

/**
 * Removes `item` and what can't stand without it: lines parallel to a
 * deleted frame or through a deleted point go too, as do measurements to
 * it. A point pinned to a line or axis that goes is unpinned where it is.
 * Says how many lines and measurements went with it.
 */
export function removeItem(world: World, item: ItemRef): { world: World; removed: { lines: number; measurements: number } } {
  const { scene } = world;
  const doomed = { frame: new Set<string>(), event: new Set<string>(), line: new Set<string>() };
  if (item.kind === "frame") {
    doomed.frame.add(item.id);
    for (const line of scene.lines) if (line.frameId === item.id) doomed.line.add(line.id);
  }
  if (item.kind === "event") {
    doomed.event.add(item.id);
    for (const line of scene.lines) if (line.through === item.id) doomed.line.add(line.id);
  }
  if (item.kind === "line") doomed.line.add(item.id);

  const goes = (ref: LineRef) => (ref.kind === "line" ? doomed.line.has(ref.id) : doomed.frame.has(ref.frameId));
  const events = scene.events
    .filter((event) => !doomed.event.has(event.id))
    .map((event): MarkedEvent => {
      if (event.place.type !== "intersection" || (!goes(event.place.a) && !goes(event.place.b))) return event;
      const at = eventAt(scene, event);
      return at ? { ...event, place: { type: "free", at } } : event;
    });

  const end = (ref: ItemRef) =>
    sameItem(ref, item) ||
    (ref.kind === "frame" && doomed.frame.has(ref.id)) ||
    (ref.kind === "event" && doomed.event.has(ref.id));
  const measurementGoes = (m: Measurement) => (item.kind === "measurement" && m.id === item.id) || end(m.a) || end(m.b);
  const goneMeasurements = scene.measurements.filter(measurementGoes).length;

  const next: World = {
    ...world,
    scene: {
      frames: scene.frames.filter((f) => !doomed.frame.has(f.id)),
      events,
      lines: scene.lines.filter((l) => !doomed.line.has(l.id)),
      measurements: scene.measurements.filter((m) => !measurementGoes(m)),
    },
    view: { ...world.view, selection: world.view.selection && end(world.view.selection) ? null : world.view.selection },
  };
  return {
    world: next,
    removed: {
      lines: doomed.line.size - (item.kind === "line" ? 1 : 0),
      measurements: goneMeasurements - (item.kind === "measurement" ? 1 : 0),
    },
  };
}

// Time.

export const setObserver = (world: World, observerId: string): World => ({
  ...world,
  clock: { ...world.clock, observerId },
});

/** Sets the time, kept inside the range. */
export const setTime = (world: World, tau: number): World => ({
  ...world,
  clock: { ...world.clock, tau: clamp(tau, world.clock.range.from, world.clock.range.to) },
});

/** Sets the range, if it starts before it ends, and keeps the time inside it. */
export function setRange(world: World, range: TimeRange): World {
  if (!(range.from < range.to)) return world;
  return { ...world, clock: { ...world.clock, range, tau: clamp(world.clock.tau, range.from, range.to) } };
}

export const setPlaying = (world: World, playing: boolean): World => ({ ...world, clock: { ...world.clock, playing } });

/** Moves time on by `dct` while playing, back to the start of the range after the end. */
export function tick(world: World, dct: number): World {
  if (!world.clock.playing) return world;
  const { range } = world.clock;
  const next = world.clock.tau + dct;
  return { ...world, clock: { ...world.clock, tau: next > range.to || next < range.from ? range.from : next } };
}

// Settings and view.

export const setRelativity = (world: World, relativity: Relativity): World => ({
  ...world,
  settings: { ...world.settings, relativity },
});

export const setUnits = (world: World, units: UnitSystem["id"]): World => ({
  ...world,
  settings: { ...world.settings, units },
});

export const setPan = (world: World, pan: Point): World => ({ ...world, view: { ...world.view, pan } });

/** Pans by `by` pixels from where it is. */
export const panBy = (world: World, by: Point): World =>
  setPan(world, { x: world.view.pan.x + by.x, y: world.view.pan.y + by.y });

/** Zooms to `zoom`, kept within what the diagram allows, panned to `pan`. */
export const setZoom = (world: World, zoom: number, pan: Point = world.view.pan): World => ({
  ...world,
  view: { ...world.view, zoom: clampZoom(zoom), pan },
});

/** Zooms by `factor`, keeping the point `at` (pixels from the diagram's middle) where it is. */
export const zoomBy = (world: World, factor: number, at: Point = { x: 0, y: 0 }): World => {
  const { zoom, pan } = world.view;
  const next = clampZoom(zoom * factor);
  return next === zoom ? world : setZoom(world, next, panZoomedAt(pan, zoom, next, at));
};

export const select = (world: World, item: ItemRef | null): World => ({
  ...world,
  view: { ...world.view, selection: item && { kind: item.kind, id: item.id } },
});
