import type { Point } from "@/lib/geometry";
import type { Axis, ItemRef } from "@/lib/items";
import type { Relativity } from "@/lib/kinematics";
import type { SpacetimeEvent } from "@/lib/spacetime";
import type { UnitSystem } from "@/lib/units";
import * as command from "./commands";
import { newEvent, type EventPlacement, type MarkedEvent } from "./model/event";
import { newFrame, type FrameChange } from "./model/frame";
import { newLine, type GuideLine, type LightHeading } from "./model/line";
import { newMeasurement } from "./model/measurement";
import { measurementBetween } from "./queries";
import type { WorldStore } from "./store";
import type { Scene, TimeRange } from "./world";

/** What a new line is parallel to: a frame's axis (S's time axis by default), or light. */
export type LineSpec = { frameId?: string; axis?: Axis; light?: LightHeading; name?: string; id?: string };

/**
 * The commands, bound to a store: what the toolbar, the panels, the canvas
 * and Learn call to change the world. The ones that add something give it
 * an id (from `newId`) and its next free name, and return its id. Given an
 * id that's already there, they leave it as it is, so a solution played
 * twice doesn't draw everything twice.
 */
export function bindActions(store: WorldStore, newId: () => string = () => crypto.randomUUID()) {
  const apply = (fn: Parameters<WorldStore["set"]>[0]) => store.set(fn);
  const has = (key: keyof Scene, id: string) => store.get().scene[key].some((item) => item.id === id);

  return {
    placeFrame(origin: SpacetimeEvent, id = newId()) {
      if (has("frames", id)) return id;
      apply((w) => command.addFrame(w, newFrame(w.scene.frames, origin, id)));
      return id;
    },
    updateFrame: (id: string, change: FrameChange) => apply((w) => command.updateFrame(w, id, change)),

    placeEvent(place: EventPlacement, { id = newId(), name }: { id?: string; name?: string } = {}) {
      if (has("events", id)) return id;
      apply((w) => command.addEvent(w, { ...newEvent(w.scene.events, place, id), ...(name && { name }) }));
      return id;
    },
    updateEvent: (id: string, change: Partial<MarkedEvent>) => apply((w) => command.updateEvent(w, id, change)),

    /** Draws a line through the point `through`, parallel to S's time axis unless `spec` says otherwise. */
    drawLine(through: string, { id = newId(), frameId = "s", axis = "time", light, name }: LineSpec = {}) {
      if (has("lines", id)) return id;
      apply((w) =>
        command.addLine(w, {
          ...newLine(w.scene.lines, through, id),
          frameId,
          axis,
          ...(light && { light }),
          ...(name && { name }),
        }),
      );
      return id;
    },
    updateLine: (id: string, change: Partial<GuideLine>) => apply((w) => command.updateLine(w, id, change)),

    /** Measures between `a` and `b`, or, with `reuse`, finds the measurement already there. */
    measure(a: ItemRef, b: ItemRef, { reuse = false, id = newId() }: { reuse?: boolean; id?: string } = {}) {
      const existing = reuse ? measurementBetween(store.get().scene, a, b) : undefined;
      if (existing) return existing.id;
      if (has("measurements", id)) return id;
      apply((w) => command.addMeasurement(w, newMeasurement(w.scene.measurements, a, b, id)));
      return id;
    },

    setVisible: (item: ItemRef, visible: boolean) => apply((w) => command.setVisible(w, item, visible)),

    /** Removes `item` and what depends on it; returns what else went, and the scene before, for undo. */
    remove(item: ItemRef) {
      const before = store.get().scene;
      const { world, removed } = command.removeItem(store.get(), item);
      store.set(world);
      return { removed, before };
    },
    restoreScene: (scene: Scene) => apply((w) => command.restoreScene(w, scene)),

    select: (item: ItemRef | null) => apply((w) => command.select(w, item)),

    setObserver: (frameId: string) => apply((w) => command.setObserver(w, frameId)),
    setTime: (tau: number) => apply((w) => command.setTime(w, tau)),
    setRange: (range: TimeRange) => apply((w) => command.setRange(w, range)),
    setPlaying: (playing: boolean) => apply((w) => command.setPlaying(w, playing)),
    togglePlaying: () => apply((w) => command.setPlaying(w, !w.clock.playing)),
    tick: (dct: number) => apply((w) => command.tick(w, dct)),

    setRelativity: (relativity: Relativity) => apply((w) => command.setRelativity(w, relativity)),
    setUnits: (units: UnitSystem["id"]) => apply((w) => command.setUnits(w, units)),
    setPan: (pan: Point) => apply((w) => command.setPan(w, pan)),
    panBy: (by: Point) => apply((w) => command.panBy(w, by)),
    setZoom: (zoom: number, pan?: Point) => apply((w) => command.setZoom(w, zoom, pan)),
    zoomBy: (factor: number, at?: Point) => apply((w) => command.zoomBy(w, factor, at)),
  };
}

export type WorldActions = ReturnType<typeof bindActions>;
