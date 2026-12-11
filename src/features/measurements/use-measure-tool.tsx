import { Ruler } from "lucide-react";
import { useState } from "react";
import { Segment } from "@/components/diagram/segment";
import type { DiagramTool } from "@/components/diagram/tool";
import { useViewport } from "@/components/diagram/viewport-context";
import type { Point } from "@/lib/geometry";
import { sameItem, type ItemRef } from "@/lib/items";
import type { SpacetimeEvent } from "@/lib/spacetime";
import { toScreen } from "@/lib/viewport";
import { MEASURE_COLOR } from "@/engine/model/measurement";

/**
 * The ruler: click a frame (its object) or a point, then another, to
 * measure between them. After the first, a line follows the pointer from it.
 * Clicking empty space starts again.
 */
export function useMeasureTool({
  resolve,
  onMeasure,
}: {
  resolve: (item: ItemRef) => SpacetimeEvent | null;
  onMeasure: (a: ItemRef, b: ItemRef) => void;
}): DiagramTool {
  const [first, setFirst] = useState<ItemRef | null>(null);
  const [pointer, setPointer] = useState<Point | null>(null);
  const start = first && resolve(first);

  return {
    id: "measure",
    label: "Measure between events or frames",
    icon: Ruler,
    shortcut: "m",
    cursor: "crosshair",
    picks: ["event", "frame"],
    onPickItem: (item) => {
      if (!first) setFirst(item);
      else if (!sameItem(first, item)) {
        setFirst(null);
        onMeasure(first, item);
      }
    },
    onPointerMove: ({ point }) => setPointer(point),
    onPointerDown: ({ event }) => {
      if (event.button === 0) setFirst(null);
    },
    onPointerLeave: () => setPointer(null),
    onDeactivate: () => {
      setFirst(null);
      setPointer(null);
    },
    overlay: start && pointer && <RubberBand from={start} to={pointer} />,
  };
}

/** A dashed line from an event to the pointer, while choosing the second end of a measurement. */
function RubberBand({ from, to }: { from: SpacetimeEvent; to: Point }) {
  return (
    <g className="pointer-events-none">
      <Segment from={toScreen(useViewport(), from)} to={to} stroke={MEASURE_COLOR} strokeWidth={1.5} strokeDasharray="4 4" />
    </g>
  );
}
