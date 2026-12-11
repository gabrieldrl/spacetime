import { isGalilean } from "./kinematics";
import { gammaOf } from "./relativity";
import type { SpacetimeEvent } from "./spacetime";

/** Any inertial frame: how fast it moves relative to S (v/c), and the event in S its origin is at. */
export type Inertial = { beta: number; origin: SpacetimeEvent };

/**
 * An event's coordinates in `frame`, from its coordinates in S: the Lorentz
 * transformation about the frame's origin, x′ = γ(x − vt), ct′ = γ(ct − vx/c).
 * In Galilean relativity it's the Galilean one, x′ = x − vt, t′ = t.
 */
export function toFrame(frame: Inertial, event: SpacetimeEvent): SpacetimeEvent {
  const dx = event.x - frame.origin.x;
  const dct = event.ct - frame.origin.ct;
  if (isGalilean()) return { x: dx - frame.beta * dct, ct: dct };
  const gamma = gammaOf(frame.beta);
  return { x: gamma * (dx - frame.beta * dct), ct: gamma * (dct - frame.beta * dx) };
}

/** The event in S at coordinates `coords` in `frame`: the inverse transformation. */
export function fromFrame(frame: Inertial, coords: SpacetimeEvent): SpacetimeEvent {
  if (isGalilean()) {
    return { x: frame.origin.x + coords.x + frame.beta * coords.ct, ct: frame.origin.ct + coords.ct };
  }
  const gamma = gammaOf(frame.beta);
  return {
    x: frame.origin.x + gamma * (coords.x + frame.beta * coords.ct),
    ct: frame.origin.ct + gamma * (coords.ct + frame.beta * coords.x),
  };
}

/**
 * The velocity, as v/c, of something moving at `beta` in S, measured in
 * `frame`: u′ = (u − v) / (1 − uv/c²), or in Galilean relativity u′ = u − v.
 */
export const velocityIn = (frame: Inertial, beta: number) =>
  isGalilean() ? beta - frame.beta : (beta - frame.beta) / (1 - beta * frame.beta);

/** The spacetime interval between two events, (Δs)² = (cΔt)² − Δx², the same in every frame. */
export function intervalSquared(a: SpacetimeEvent, b: SpacetimeEvent) {
  const dct = b.ct - a.ct;
  const dx = b.x - a.x;
  return dct * dct - dx * dx;
}

/** Whether an interval is timelike (one event can cause the other), spacelike, or lightlike (light links them). */
export function intervalKind(s2: number) {
  if (Math.abs(s2) < 1e-9) return "lightlike";
  return s2 > 0 ? "timelike" : "spacelike";
}

/** Something moving at constant velocity: in S, x = x0 + β·ct. */
export type Worldline = { x0: number; beta: number };

/** The worldline of something at rest at a frame's origin: the frame's own time axis. */
export const originWorldline = (frame: Inertial): Worldline => ({
  x0: frame.origin.x - frame.beta * frame.origin.ct,
  beta: frame.beta,
});

/**
 * Where a worldline is at time `tau` in `frame`: the event on it that the
 * frame says happens at ct′ = tau. In S that's just x = x0 + β·tau.
 */
export function worldlineAt(frame: Inertial, line: Worldline, tau: number): SpacetimeEvent {
  // In Galilean relativity every frame's time is S's, shifted to its origin.
  if (isGalilean()) {
    const s = tau + frame.origin.ct;
    return { x: line.x0 + line.beta * s, ct: s };
  }
  // Events on the worldline are (x0 + β·s, s). Solving ct′ = tau for s:
  // s − O.ct − v(x0 + β·s − O.x) = tau/γ.
  const v = frame.beta;
  const s =
    (tau / gammaOf(v) + frame.origin.ct + v * (line.x0 - frame.origin.x)) / (1 - v * line.beta);
  return { x: line.x0 + line.beta * s, ct: s };
}

/**
 * Where light from `event` first reaches `line`, in S: the event on the
 * worldline where `event`'s future light cone meets it. Light goes towards
 * the worldline at c, and the worldline is slower than c, so it always
 * catches up. If the event is on the worldline, that's the event itself.
 */
export function lightReaches(line: Worldline, event: SpacetimeEvent): SpacetimeEvent {
  const there = line.x0 + line.beta * event.ct;
  // Light heading right is at x = x_E + (ct − ct_E); heading left, x = x_E − (ct − ct_E).
  const ct =
    event.x <= there
      ? (event.ct - event.x + line.x0) / (1 - line.beta)
      : (event.ct + event.x - line.x0) / (1 + line.beta);
  return { x: line.x0 + line.beta * ct, ct };
}
