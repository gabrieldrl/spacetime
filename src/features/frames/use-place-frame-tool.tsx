import { Plus } from "lucide-react";
import { useState } from "react";
import type { DiagramPointer, DiagramTool } from "@/components/diagram/tool";
import { ORIGIN, type SpacetimeEvent } from "@/lib/spacetime";
import { snapEvent } from "@/lib/viewport";
import { newFrame, type Frame } from "@/engine/model/frame";
import { FrameAxes } from "./frame-axes";

/**
 * The plus: shows the next frame faintly under the pointer, and places it
 * where you click. Its origin snaps onto S's origin when close to it.
 */
export function usePlaceFrameTool({
  frames,
  onPlace,
}: {
  frames: Frame[];
  onPlace: (origin: SpacetimeEvent) => void;
}): DiagramTool {
  // Where the new frame would go, while the pointer is over the diagram.
  const [preview, setPreview] = useState<SpacetimeEvent | null>(null);
  const at = ({ view, point }: DiagramPointer) => snapEvent(view, point, [ORIGIN]);

  return {
    id: "frame",
    label: "Add a frame of reference",
    icon: Plus,
    shortcut: "f",
    cursor: "crosshair",
    onPointerMove: (pointer) => setPreview(at(pointer)),
    onPointerDown: (pointer) => {
      if (pointer.event.button !== 0) return;
      setPreview(null);
      onPlace(at(pointer));
    },
    onPointerLeave: () => setPreview(null),
    onDeactivate: () => setPreview(null),
    overlay: preview && <FrameAxes frame={newFrame(frames, preview, "preview")} opacity={0.35} />,
  };
}
