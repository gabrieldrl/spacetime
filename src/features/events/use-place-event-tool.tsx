import { CircleDot } from "lucide-react";
import { useState } from "react";
import { Marker } from "@/components/diagram/marker";
import type { DiagramPointer, DiagramTool } from "@/components/diagram/tool";
import type { Point } from "@/lib/geometry";
import { intersect } from "@/lib/lines";
import type { SpacetimeEvent } from "@/lib/spacetime";
import { snapEvent, toScreen, type Viewport } from "@/lib/viewport";
import { EVENT_COLOR, eventName, newEvent, type EventPlacement, type MarkedEvent } from "@/engine/model/event";

/** How close, in pixels, the pointer must be to where two lines cross to snap onto it. */
const SNAP_DISTANCE = 14;

/** A line the point tool can snap to where it crosses another. */
import type { SnapLine } from "@/engine";

export type { SnapLine };

/**
 * The point tool: shows the next event faintly under the pointer, and places
 * it where you click. Near where two lines or axes cross, it snaps there,
 * and the point stays on both as they move.
 */
export function usePlaceEventTool({
  events,
  snapLines,
  positionOf,
  onPlace,
}: {
  events: MarkedEvent[];
  snapLines: SnapLine[];
  positionOf: (place: EventPlacement) => SpacetimeEvent | null;
  onPlace: (place: EventPlacement) => void;
}): DiagramTool {
  const [preview, setPreview] = useState<EventPlacement | null>(null);
  const placeAt = ({ view, point }: DiagramPointer) => snapPlace(view, point, snapLines);
  const previewAt = preview && positionOf(preview);

  return {
    id: "event",
    label: "Add an event",
    icon: CircleDot,
    shortcut: "p",
    cursor: "crosshair",
    onPointerMove: (pointer) => setPreview(placeAt(pointer)),
    onPointerDown: (pointer) => {
      if (pointer.event.button !== 0) return;
      setPreview(null);
      onPlace(placeAt(pointer));
    },
    onPointerLeave: () => setPreview(null),
    onDeactivate: () => setPreview(null),
    overlay: previewAt && (
      <Marker
        at={previewAt}
        color={EVENT_COLOR}
        label={`${eventName(newEvent(events, preview, "preview").n)}${preview.type === "intersection" ? " (pinned where lines cross)" : ""}`}
        opacity={0.45}
      />
    ),
  };
}

/** Where a point at `point` goes: where two lines cross, if one is close enough, or free otherwise. */
function snapPlace(view: Viewport, point: Point, lines: SnapLine[]): EventPlacement {
  let best: { place: EventPlacement; distance: number } | null = null;
  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      const at = intersect(lines[i].line, lines[j].line);
      if (!at) continue;
      const p = toScreen(view, at);
      const distance = Math.hypot(p.x - point.x, p.y - point.y);
      if (distance < SNAP_DISTANCE && (!best || distance < best.distance)) {
        best = { place: { type: "intersection", a: lines[i].ref, b: lines[j].ref }, distance };
      }
    }
  }
  return best?.place ?? { type: "free", at: snapEvent(view, point) };
}
