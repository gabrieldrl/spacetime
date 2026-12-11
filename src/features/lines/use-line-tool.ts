import { Slash } from "lucide-react";
import type { DiagramTool } from "@/components/diagram/tool";

/**
 * The line tool: click a point to draw a line through it, at rest in S to
 * start with; then choose in the inspector which frame's axis it's parallel to.
 */
export function lineTool(onAdd: (eventId: string) => void): DiagramTool {
  return {
    id: "line",
    label: "Add a line through an event",
    icon: Slash,
    shortcut: "l",
    cursor: "crosshair",
    picks: ["event"],
    onPickItem: (item) => onAdd(item.id),
  };
}
