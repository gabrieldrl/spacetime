import { timeSymbol } from "@/lib/units";
import { nextFree } from "@/lib/naming";
import { ORIGIN, type SpacetimeEvent } from "@/lib/spacetime";

/** How fast a new frame moves relative to S, as a fraction of c: enough to see its axes tilt. */
export const DEFAULT_BETA = 0.5;

/**
 * An inertial frame of reference moving relative to S at `beta` (v/c), with
 * its origin at the event `origin`. `n` is how many primes it has: S is 0,
 * S′ is 1. A hidden frame stays in the list but isn't drawn.
 *
 * Each frame is also an object, at rest at its origin, such as a spaceship:
 * its time axis is that object's worldline, and it can be given a `name`.
 */
export type Frame = { id: string; n: number; beta: number; origin: SpacetimeEvent; visible: boolean; name?: string };

/** What the inspector can change about a frame. */
export type FrameChange = Partial<Pick<Frame, "beta" | "origin" | "visible" | "name">>;

/** S itself: the frame the diagram is drawn in, at rest, with its origin at the origin. */
export const FRAME_S: Frame = { id: "s", n: 0, beta: 0, origin: ORIGIN, visible: true };

const PRIMES = ["", "′", "″", "‴"];
const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/** The primes for frame `n`: none for S, then ′, ″, ‴, then ⁽⁴⁾ and on. */
export function primes(n: number) {
  if (n < PRIMES.length) return PRIMES[n];
  return `⁽${[...String(n)].map((digit) => SUPERSCRIPT[Number(digit)]).join("")}⁾`;
}

export const frameName = (n: number) => `S${primes(n)}`;

/** What a frame (and its object) is called: the name it's been given, or S′ and on. */
export const frameDisplayName = (frame: Frame) => frame.name?.trim() || frameName(frame.n);

/** A frame's name with its primes beside it when it has been renamed: "Ship A (S′)". */
export const frameLongName = (frame: Frame) =>
  frame.name?.trim() ? `${frame.name.trim()} (${frameName(frame.n)})` : frameName(frame.n);

export const axisLabels = (n: number) => ({ time: `ct${primes(n)}`, space: `x${primes(n)}` });

/** What a frame's coordinates are called in readouts: t′ with real units, else ct′, and x′. */
export const readoutLabels = (n: number) => ({ time: timeSymbol(primes(n)), space: `x${primes(n)}` });

/** Set per theme in globals.css; none is red, which means deleting or a wrong answer. */
const COLORS = [1, 2, 3, 4, 5, 6].map((i) => `var(--frame-${i})`);

/** Each frame's own colour, by its number of primes: S is drawn in the text colour, and amber is kept for light. */
export const frameColor = (n: number) => (n === 0 ? "currentColor" : COLORS[(n - 1) % COLORS.length]);

/** The next new frame (with the fewest primes not taken) with its origin at `origin`, as it would be added to `frames`. */
export function newFrame(frames: Frame[], origin: SpacetimeEvent, id: string = crypto.randomUUID()): Frame {
  return { id, n: nextFree(frames.map((frame) => frame.n)), beta: DEFAULT_BETA, origin, visible: true };
}
