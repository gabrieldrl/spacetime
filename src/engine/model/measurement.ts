import { timeDeltaSymbol } from "@/lib/units";
import type { ItemRef } from "@/lib/items";
import { intervalSquared, toFrame, type Inertial } from "@/lib/lorentz";
import { nextFree } from "@/lib/naming";
import type { SpacetimeEvent } from "@/lib/spacetime";

/**
 * A measurement between two things on the diagram: points (events), or
 * frames, each standing for the object at rest at its origin. It's made in
 * the frame time is kept in: a frame's object counts as where it is at that
 * frame's "now", so between two frames it's the distance between their
 * objects at that moment, and it changes as time plays.
 */
export type Measurement = { id: string; n: number; a: ItemRef; b: ItemRef; visible: boolean };

export const MEASURE_COLOR = "var(--muted)";

export function newMeasurement(
  measurements: Measurement[],
  a: ItemRef,
  b: ItemRef,
  id: string = crypto.randomUUID(),
): Measurement {
  return { id, n: nextFree(measurements.map((m) => m.n)), a, b, visible: true };
}

/** The separations between two events in `frame` (Δx′ and cΔt′), and the interval between them, which every frame agrees on. */
export function separation(frame: Inertial, from: SpacetimeEvent, to: SpacetimeEvent) {
  const a = toFrame(frame, from);
  const b = toFrame(frame, to);
  return { dx: Math.abs(b.x - a.x), dct: Math.abs(b.ct - a.ct), s2: intervalSquared(from, to) };
}

/** The names of the separations in the frame with `primes`: Δx′ and cΔt′. */
export const deltaNames = (primes: string) => ({ dx: `Δx${primes}`, dct: timeDeltaSymbol(primes) });
