import type { SceneItem } from "@/features/scene/scene-item";
import type { ItemRef } from "@/lib/items";
import { MEASURE_COLOR, type Measurement } from "@/engine/model/measurement";

/** The measurements as the components panel lists them, named by their two ends, with their current reading. */
export function measurementSceneItems(
  measurements: Measurement[],
  nameOf: (item: ItemRef) => string,
  readingOf: (measurement: Measurement) => string | null,
): SceneItem[] {
  return measurements.map((m) => {
    const name = `${nameOf(m.a)} ↔ ${nameOf(m.b)}`;
    return {
      kind: "measurement",
      id: m.id,
      name,
      label: `measurement ${name}`,
      detail: readingOf(m) ?? undefined,
      color: MEASURE_COLOR,
      visible: m.visible,
    };
  });
}
