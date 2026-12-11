import { CoordinateGuides } from "@/components/diagram/guides";
import { Marker } from "@/components/diagram/marker";
import type { ItemRef } from "@/lib/items";
import type { Inertial } from "@/lib/lorentz";
import type { SpacetimeEvent } from "@/lib/spacetime";
import { EVENT_COLOR, eventDisplayName, type MarkedEvent } from "@/engine/model/event";

/** A frame whose axes an event's coordinates are read off, in its own colour. */
export type GuideFrame = { id: string; frame: Inertial; color: string; labels: { time: string; space: string } };

/**
 * Every visible event as a dot, at `positionOf` it. The selected event also
 * has dotted lines to the axes of each frame in `guideFrames` (S and every
 * frame shown), each in that frame's colour, with its coordinates written
 * where they meet the axes; only the selected one, so a busy diagram stays
 * readable. An event whose lines no longer meet isn't drawn.
 */
export function EventsLayer({
  events,
  positionOf,
  guideFrames,
  isSelected,
  onPick,
}: {
  events: MarkedEvent[];
  positionOf: (event: MarkedEvent) => SpacetimeEvent | null;
  guideFrames: GuideFrame[];
  isSelected: (item: ItemRef) => boolean;
  onPick?: (item: ItemRef) => void;
}) {
  return events
    .filter((event) => event.visible)
    .map((event) => {
      const at = positionOf(event);
      if (!at) return null;
      const item: ItemRef = { kind: "event", id: event.id };
      const selected = isSelected(item);
      return (
        <g key={event.id}>
          {selected &&
            guideFrames.map((guide) => (
              <CoordinateGuides key={guide.id} event={at} frame={guide.frame} color={guide.color} labels={guide.labels} />
            ))}
          <Marker
            at={at}
            color={EVENT_COLOR}
            label={eventDisplayName(event)}
            selected={selected}
            onSelect={onPick && (() => onPick(item))}
          />
        </g>
      );
    });
}
