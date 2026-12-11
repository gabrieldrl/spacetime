import type { WorldActions } from "@/engine";
import type { MarkedEvent } from "@/engine/model/event";
import type { Frame } from "@/engine/model/frame";
import { formatNumber } from "@/lib/format";
import type { ItemRef } from "@/lib/items";
import { within } from "@/lib/kinematics";
import { toFrame } from "@/lib/lorentz";
import { gammaOf } from "@/lib/relativity";
import type { SpacetimeEvent } from "@/lib/spacetime";

// What activities are written with. Every answer and every number in a
// solution is worked out from an activity's given data by the maths the
// world uses, in special relativity whatever the world is set to. None is
// typed in.

/** Works `fn` out in special relativity. */
export const sr = <T>(fn: () => T) => within("special", fn);

/** A number as solutions show it: "1.25". */
export const f = (value: number, digits = 2) => formatNumber(value, digits);

/** γ at `beta`, in special relativity. */
export const g = (beta: number) => sr(() => gammaOf(beta));

/** When `frame` says `at` happens, in special relativity. */
export const ctIn = (frame: Frame, at: SpacetimeEvent) => sr(() => toFrame(frame, at).ct);

/** Works `fn` out in Galilean relativity, as Galileo and Newton would. */
export const gal = <T>(fn: () => T) => within("galilean", fn);

/** Where and when `frame` says `at` happens, in special relativity. */
export const coordsIn = (frame: Frame, at: SpacetimeEvent) => sr(() => toFrame(frame, at));

/** A named frame for an activity's world, with a fixed id its checks and solution can use. */
export const frame = (id: string, n: number, beta: number, origin: SpacetimeEvent, name: string): Frame => ({
  id,
  n,
  beta,
  origin,
  name,
  visible: true,
});

/** A named point at `at`, with a fixed id. */
export const event = (id: string, n: number, at: SpacetimeEvent, name: string): MarkedEvent => ({
  id,
  n,
  place: { type: "free", at },
  name,
  visible: true,
});

/** Where a free point is. */
export const positionOf = (e: MarkedEvent): SpacetimeEvent => (e.place.type === "free" ? e.place.at : { x: 0, ct: 0 });

/** Measures between `a` and `b` (or finds that measurement) and opens it, as a solution step. */
export function showMeasurement(act: WorldActions, a: ItemRef, b: ItemRef) {
  act.select({ kind: "measurement", id: act.measure(a, b, { reuse: true }) });
}
