import type { Point } from "@/lib/geometry";
import type { ItemRef } from "@/lib/items";
import type { Relativity } from "@/lib/kinematics";
import type { UnitSystem } from "@/lib/units";
import type { MarkedEvent } from "./model/event";
import { FRAME_S, type Frame } from "./model/frame";
import type { GuideLine } from "./model/line";
import type { Measurement } from "./model/measurement";

/**
 * The world: everything the simulator is, as one plain value. The canvas,
 * the panels, the toolbar and Learn all read it, and change it only through
 * the commands in `commands.ts`. It holds no functions, so it can be saved,
 * copied, compared and tested without a browser.
 */
export type World = { scene: Scene; clock: Clock; settings: Settings; view: View };

/** What's on the diagram: frames, points, lines and measurements. */
export type Scene = { frames: Frame[]; events: MarkedEvent[]; lines: GuideLine[]; measurements: Measurement[] };

/** The span of time the slider covers and playing loops over, in units of ct. */
export type TimeRange = { from: number; to: number };

/**
 * Time: which frame's time is kept (`observerId`), the time now in that
 * frame (`tau`, as ct′), the `range` it runs over, and whether it's playing.
 */
export type Clock = { observerId: string; tau: number; range: TimeRange; playing: boolean };

/** Which relativity the maths follows, and which units numbers are shown in. */
export type Settings = { relativity: Relativity; units: UnitSystem["id"] };

/**
 * How the diagram is looked at: how far it's panned, in pixels, how far
 * it's zoomed (1 is as it starts), and what's selected.
 */
export type View = { pan: Point; zoom: number; selection: ItemRef | null };

/** A world to start from, such as a problem's: anything left out takes its default. */
export type WorldSeed = {
  scene?: Partial<Scene>;
  clock?: Partial<Omit<Clock, "playing">>;
  settings?: Partial<Settings>;
  view?: Partial<Pick<View, "pan" | "zoom">>;
};

export const EMPTY_SCENE: Scene = { frames: [], events: [], lines: [], measurements: [] };

export const DEFAULT_TIME_RANGE: TimeRange = { from: -20, to: 20 };

/** A new world from `seed`, with everything it leaves out at its default. */
export function createWorld(seed: WorldSeed = {}): World {
  return {
    scene: { ...EMPTY_SCENE, ...seed.scene },
    clock: { observerId: FRAME_S.id, tau: 0, range: DEFAULT_TIME_RANGE, ...seed.clock, playing: false },
    settings: { relativity: "special", units: "diagram", ...seed.settings },
    view: { pan: { x: 0, y: 0 }, zoom: 1, ...seed.view, selection: null },
  };
}
