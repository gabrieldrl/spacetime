import { formatNumber } from "@/lib/format";
import type { Point } from "@/lib/geometry";
import { axisDirection } from "@/lib/lines";
import { angleOf } from "@/lib/relativity";
import type { SpacetimeEvent } from "@/lib/spacetime";
import { toScreen } from "@/lib/viewport";
import { useViewport } from "./viewport-context";

/** How far the arcs are from the frame's origin, in pixels. */
const RADIUS = 44;

/** A direction in S, as a unit vector on screen, where y runs down. */
function onScreen(direction: SpacetimeEvent): Point {
  const length = Math.hypot(direction.x, direction.ct);
  return { x: direction.x / length, y: -direction.ct / length };
}

/**
 * The angle θ a moving frame's axes tilt by, drawn at its origin: from S's
 * ct axis to its ct′ axis, and from S's x axis to its x′ axis (which doesn't
 * tilt in Galilean relativity). Short dashed rays show S's directions there,
 * for a frame whose origin is away from S's axes. tan θ = v/c.
 */
export function AxisAngles({ origin, beta, color }: { origin: SpacetimeEvent; beta: number; color: string }) {
  const view = useViewport();
  if (Math.abs(beta) < 1e-6) return null;
  const centre = toScreen(view, origin);
  const label = `θ = ${formatNumber(Math.abs(angleOf(beta)), 1)}°`;
  const space = axisDirection(beta, "space");
  return (
    <g className="pointer-events-none">
      <Wedge centre={centre} from={{ x: 0, ct: 1 }} to={axisDirection(beta, "time")} color={color} label={label} />
      {space.ct !== 0 && <Wedge centre={centre} from={{ x: 1, ct: 0 }} to={space} color={color} label="θ" />}
    </g>
  );
}

/** One angle: a shaded wedge with an arc, from S's direction `from` to the frame's `to`, and its label. */
function Wedge({
  centre,
  from,
  to,
  color,
  label,
}: {
  centre: Point;
  from: SpacetimeEvent;
  to: SpacetimeEvent;
  color: string;
  label: string;
}) {
  const a = onScreen(from);
  const b = onScreen(to);
  const at = (u: Point, r: number): Point => ({ x: centre.x + u.x * r, y: centre.y + u.y * r });
  const start = at(a, RADIUS);
  const end = at(b, RADIUS);
  // Screen y runs down, so a positive cross product turns clockwise: SVG's sweep flag 1.
  const sweep = a.x * b.y - a.y * b.x > 0 ? 1 : 0;
  const arc = `A ${RADIUS} ${RADIUS} 0 0 ${sweep} ${end.x} ${end.y}`;
  const middle = onScreen({ x: from.x + to.x / Math.hypot(to.x, to.ct), ct: from.ct + to.ct / Math.hypot(to.x, to.ct) });
  const text = at(middle, RADIUS + 10);
  const ray = at(a, RADIUS + 24);
  return (
    <>
      <line x1={centre.x} y1={centre.y} x2={ray.x} y2={ray.y} stroke="currentColor" strokeOpacity={0.35} strokeDasharray="3 3" />
      <path d={`M ${centre.x} ${centre.y} L ${start.x} ${start.y} ${arc} Z`} fill={color} fillOpacity={0.12} />
      <path d={`M ${start.x} ${start.y} ${arc}`} fill="none" stroke={color} strokeWidth={1.5} />
      <text
        x={text.x}
        y={text.y}
        // To the side the angle opens on, clear of S's axis.
        textAnchor={middle.x < 0 ? "end" : "start"}
        dominantBaseline="middle"
        fill={color}
        className="text-xs font-medium italic select-none"
        style={{ paintOrder: "stroke", stroke: "var(--background)", strokeWidth: 3 }}
      >
        {label}
      </text>
    </>
  );
}
