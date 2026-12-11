import { Hand } from "lucide-react";
import { useRef, useState } from "react";
import type { DiagramTool } from "@/components/diagram/tool";
import type { Point } from "@/lib/geometry";

/**
 * The hand: dragging moves the diagram. `offset` is how far S's origin has
 * been moved from the middle of the diagram, in pixels; dragging calls
 * `onPan` with the next.
 */
export function usePanTool({ offset, onPan }: { offset: Point; onPan: (offset: Point) => void }) {
  // Where the pointer and the offset were when the drag started, while dragging.
  const drag = useRef<{ pointer: Point; offset: Point } | null>(null);
  const [dragging, setDragging] = useState(false);

  const tool: DiagramTool = {
    id: "pan",
    label: "Pan",
    icon: Hand,
    shortcut: "h",
    cursor: dragging ? "grabbing" : "grab",
    onPointerDown: ({ event }) => {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = { pointer: { x: event.clientX, y: event.clientY }, offset };
      setDragging(true);
    },
    onPointerMove: ({ event }) => {
      const start = drag.current;
      if (!start) return;
      onPan({
        x: start.offset.x + event.clientX - start.pointer.x,
        y: start.offset.y + event.clientY - start.pointer.y,
      });
    },
    onPointerUp: () => {
      drag.current = null;
      setDragging(false);
    },
  };

  return tool;
}
