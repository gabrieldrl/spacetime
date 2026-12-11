import type { SpacetimeEvent } from "@/lib/spacetime";
import { toScreen } from "@/lib/viewport";
import { Halo } from "./guides";
import { Segment } from "./segment";
import { useViewport } from "./viewport-context";

/** How long the ticks at each end of a measurement are, in pixels. */
const TICK = 6;

/**
 * A ruler between two events: a line with a tick across each end and
 * `label` at its middle, set off to one side.
 */
export function MeasureLine({
  from,
  to,
  label,
  color,
  selected = false,
  onSelect,
}: {
  from: SpacetimeEvent;
  to: SpacetimeEvent;
  label: string;
  color: string;
  selected?: boolean;
  onSelect?: () => void;
}) {
  const view = useViewport();
  const a = toScreen(view, from);
  const b = toScreen(view, to);
  const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  // A unit vector across the line, pointing up the screen where it can.
  let normal = { x: -(b.y - a.y) / length, y: (b.x - a.x) / length };
  if (normal.y > 0) normal = { x: -normal.x, y: -normal.y };
  const tick = (p: { x: number; y: number }) => ({
    from: { x: p.x - normal.x * TICK, y: p.y - normal.y * TICK },
    to: { x: p.x + normal.x * TICK, y: p.y + normal.y * TICK },
  });
  const strokeWidth = selected ? 2.5 : 1.5;

  return (
    <g>
      <Segment from={a} to={b} stroke={color} strokeWidth={strokeWidth} onSelect={onSelect} />
      <Segment {...tick(a)} stroke={color} strokeWidth={strokeWidth} />
      <Segment {...tick(b)} stroke={color} strokeWidth={strokeWidth} />
      <g fill={color} className="pointer-events-none text-xs font-medium tabular-nums select-none">
        <Halo x={(a.x + b.x) / 2 + normal.x * 14} y={(a.y + b.y) / 2 + normal.y * 14 + 4} anchor="middle">
          {label}
        </Halo>
      </g>
    </g>
  );
}
