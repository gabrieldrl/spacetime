import type { SceneItem } from "@/features/scene/scene-item";
import { lineDisplayName, type GuideLine } from "@/engine/model/line";

/** The lines as the components panel lists them, with what each is parallel to. */
export function lineSceneItems(
  lines: GuideLine[],
  colorOf: (line: GuideLine) => string,
  describe: (line: GuideLine) => string,
): SceneItem[] {
  return lines.map((line) => ({
    kind: "line",
    id: line.id,
    name: lineDisplayName(line),
    label: `line ${lineDisplayName(line)}`,
    detail: describe(line),
    color: colorOf(line),
    visible: line.visible,
  }));
}
