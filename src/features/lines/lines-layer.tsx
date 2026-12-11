import { SpacetimeLine } from "@/components/diagram/spacetime-line";
import { DiagramLabel } from "@/components/diagram/label";
import { useViewport } from "@/components/diagram/viewport-context";
import type { ItemRef } from "@/lib/items";
import type { Line } from "@/lib/lines";
import { lineInView } from "@/lib/viewport";
import { lineDisplayName, type GuideLine } from "@/engine/model/line";

/**
 * Every visible line, dashed, in the colour of the frame it's parallel to.
 * The selected one is named at its upper end. A line whose point can't be placed isn't drawn.
 */
export function LinesLayer({
  lines,
  geometryOf,
  colorOf,
  isSelected,
  onPick,
}: {
  lines: GuideLine[];
  geometryOf: (line: GuideLine) => Line | null;
  colorOf: (line: GuideLine) => string;
  isSelected: (item: ItemRef) => boolean;
  onPick?: (item: ItemRef) => void;
}) {
  return lines
    .filter((line) => line.visible)
    .map((line) => {
      const geometry = geometryOf(line);
      if (!geometry) return null;
      const item: ItemRef = { kind: "line", id: line.id };
      return (
        <GuideLineShape
          key={line.id}
          name={lineDisplayName(line)}
          geometry={geometry}
          color={colorOf(line)}
          selected={isSelected(item)}
          onSelect={onPick && (() => onPick(item))}
        />
      );
    });
}

function GuideLineShape({
  name,
  geometry,
  color,
  selected,
  onSelect,
}: {
  name: string;
  geometry: Line;
  color: string;
  selected: boolean;
  onSelect?: () => void;
}) {
  // Label the end that's higher on the screen (later in time, or further right).
  const direction = geometry.direction.ct < 0 || (geometry.direction.ct === 0 && geometry.direction.x < 0)
    ? { x: -geometry.direction.x, ct: -geometry.direction.ct }
    : geometry.direction;
  const end = lineInView(useViewport(), geometry.through, direction);
  return (
    <g>
      <SpacetimeLine
        through={geometry.through}
        direction={direction}
        stroke={color}
        strokeWidth={selected ? 2.5 : 1.5}
        strokeDasharray="7 5"
        opacity={0.9}
        onSelect={onSelect}
      />
      {selected && end && (
        <DiagramLabel at={{ x: end.to.x + 8, y: end.to.y + 16 }} color={color}>
          {name}
        </DiagramLabel>
      )}
    </g>
  );
}
