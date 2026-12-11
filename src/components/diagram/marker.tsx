import type { SpacetimeEvent } from "@/lib/spacetime";
import { toScreen } from "@/lib/viewport";
import { useViewport } from "./viewport-context";

/**
 * A dot on the diagram at an event, with its name beside it. With
 * `onSelect`, a wider invisible circle around it makes it easy to click.
 */
export function Marker({
  at,
  color,
  label,
  selected = false,
  opacity,
  onSelect,
}: {
  at: SpacetimeEvent;
  color: string;
  label?: string;
  selected?: boolean;
  opacity?: number;
  onSelect?: () => void;
}) {
  const { x, y } = toScreen(useViewport(), at);
  return (
    <g opacity={opacity}>
      {selected && <circle cx={x} cy={y} r={9} fill="none" stroke={color} strokeWidth={1.5} opacity={0.5} />}
      <circle cx={x} cy={y} r={selected ? 5.5 : 4.5} fill={color} />
      {label && (
        <text x={x + 9} y={y - 9} fill={color} className="pointer-events-none text-sm font-medium select-none">
          {label}
        </text>
      )}
      {onSelect && (
        <circle
          cx={x}
          cy={y}
          r={12}
          fill="transparent"
          className="cursor-pointer"
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            event.stopPropagation();
            onSelect();
          }}
        />
      )}
    </g>
  );
}
