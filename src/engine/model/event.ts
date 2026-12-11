import type { LineRef } from "@/lib/items";
import { nextFree, subscript } from "@/lib/naming";
import type { SpacetimeEvent } from "@/lib/spacetime";

/**
 * Where a point is: `free`, at an event you can move, or at the
 * `intersection` of two lines or axes, which it stays on as they move.
 */
export type EventPlacement = { type: "free"; at: SpacetimeEvent } | { type: "intersection"; a: LineRef; b: LineRef };

/** A point on the diagram: a single event. Named E₁, E₂ and on, unless given a `name`. */
export type MarkedEvent = { id: string; n: number; place: EventPlacement; visible: boolean; name?: string };

/** Events are drawn in the text colour, so they stand apart from frames. */
export const EVENT_COLOR = "currentColor";

export const eventName = (n: number) => `E${subscript(n)}`;

/** What an event is called: the name it's been given, or E₁ and on. */
export const eventDisplayName = (event: MarkedEvent) => event.name?.trim() || eventName(event.n);

export function newEvent(events: MarkedEvent[], place: EventPlacement, id: string = crypto.randomUUID()): MarkedEvent {
  return { id, n: nextFree(events.map((event) => event.n)), place, visible: true };
}
