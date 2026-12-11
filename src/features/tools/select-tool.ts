import { MousePointer2 } from "lucide-react";
import type { DiagramTool } from "@/components/diagram/tool";
import type { ItemRef } from "@/lib/items";

/**
 * The arrow: clicking anything on the diagram selects it (and stops the
 * click there), so a click that reaches the tool itself is on empty space
 * and clears the selection.
 */
export function selectTool({ onSelect, onClear }: { onSelect: (item: ItemRef) => void; onClear: () => void }): DiagramTool {
  return {
    id: "select",
    label: "Select",
    icon: MousePointer2,
    shortcut: "v",
    cursor: "default",
    picks: ["frame", "event", "line", "measurement"],
    onPickItem: onSelect,
    onPointerDown: ({ event }) => {
      if (event.button === 0) onClear();
    },
  };
}
