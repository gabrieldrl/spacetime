import type { SceneItem } from "@/features/scene/scene-item";
import { formatLength, formatTime } from "@/lib/units";
import type { SpacetimeEvent } from "@/lib/spacetime";
import { EVENT_COLOR, eventDisplayName, type MarkedEvent } from "@/engine/model/event";

/** The events as the components panel lists them, with each one's (x, ct) in S, in the units chosen. */
export function eventSceneItems(
  events: MarkedEvent[],
  positionOf: (event: MarkedEvent) => SpacetimeEvent | null,
): SceneItem[] {
  return events.map((event) => {
    const at = positionOf(event);
    return {
      kind: "event",
      id: event.id,
      name: eventDisplayName(event),
      label: eventDisplayName(event),
      detail: at ? `(${formatLength(at.x, 1)}, ${formatTime(at.ct, 1)})` : "lines don’t meet",
      color: EVENT_COLOR,
      visible: event.visible,
    };
  });
}
