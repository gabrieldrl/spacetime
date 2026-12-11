import type { SceneItem } from "@/features/scene/scene-item";
import { frameColor, frameDisplayName, frameName, type Frame } from "@/engine/model/frame";

/** The frames as the components panel lists them, with each one's velocity beside its name. */
export function frameSceneItems(frames: Frame[]): SceneItem[] {
  return frames.map((frame) => ({
    kind: "frame",
    id: frame.id,
    name: frame.name?.trim() ? frame.name.trim() : <span className="italic">{frameName(frame.n)}</span>,
    label: frameDisplayName(frame),
    detail: `${frame.beta.toFixed(2)}c`,
    color: frameColor(frame.n),
    visible: frame.visible,
  }));
}
