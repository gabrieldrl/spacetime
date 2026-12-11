import { useId } from "react";
import type { Point } from "@/lib/geometry";
import { axisDirection } from "@/lib/lines";
import { gammaOf } from "@/lib/relativity";
import { axisUnit } from "@/lib/units";
import type { SpacetimeEvent } from "@/lib/spacetime";
import { lineInView, toScreen } from "@/lib/viewport";
import { Arrowhead } from "./arrowhead";
import { DiagramLabel } from "./label";
import { Segment } from "./segment";
import { useViewport } from "./viewport-context";
import { formatNumber } from "@/lib/format";

/** Space between the diagram's edge and an axis's arrowhead, in pixels. */
const EDGE = 12;

/**
 * A frame's time and space axes through the event `origin`, across the whole
 * diagram, with arrowheads and labels at their positive ends. A frame moving
 * at `beta` (v/c) has its time axis along (β, 1) and its space axis along
 * (1, β) in S's (x, ct), so both lean toward the light line by the same angle.
 *
 * Ticks mark each unit along the axes. A moving frame's units are γ times
 * longer than S's on the diagram (they sit on the hyperbolae (ct)² − x² = ±1),
 * so its ticks are further apart.
 */
export function Axes({
  origin,
  beta,
  color,
  labels,
  opacity = 1,
  selected = false,
  showOrigin = false,
  ticks = "none",
  onSelect,
}: {
  origin: SpacetimeEvent;
  beta: number;
  color: string;
  labels: { time: string; space: string };
  opacity?: number;
  selected?: boolean;
  showOrigin?: boolean;
  /** Unit ticks along the axes, with or without their numbers. */
  ticks?: "none" | "marks" | "numbers";
  /** Makes the axes clickable, to select what they belong to. */
  onSelect?: () => void;
}) {
  const view = useViewport();
  const at = toScreen(view, origin);
  const strokeWidth = selected ? 2.5 : 1.5;
  const axis = { through: origin, color, strokeWidth, onSelect };
  const unit = gammaOf(beta);

  return (
    <g opacity={opacity}>
      <Axis {...axis} direction={{ x: beta, ct: 1 }} label={labels.time + axisUnit()} labelOffset={{ x: 12, y: 14 }} />
      <Axis
        {...axis}
        direction={axisDirection(beta, "space")}
        label={labels.space + axisUnit()}
        labelOffset={{ x: -4, y: -14 }}
        anchor="end"
      />
      {ticks !== "none" && (
        <>
          <Ticks origin={origin} direction={scaled(axisDirection(beta, "time"), unit)} color={color} numbers={ticks === "numbers"} side="left" />
          <Ticks origin={origin} direction={scaled(axisDirection(beta, "space"), unit)} color={color} numbers={ticks === "numbers"} side="below" />
        </>
      )}
      {showOrigin && <circle cx={at.x} cy={at.y} r={selected ? 4 : 3} fill={color} />}
    </g>
  );
}

function Axis({
  through,
  direction,
  color,
  strokeWidth,
  label,
  labelOffset,
  anchor,
  onSelect,
}: {
  through: SpacetimeEvent;
  direction: SpacetimeEvent;
  color: string;
  strokeWidth: number;
  label: string;
  labelOffset: Point;
  anchor?: "start" | "end";
  onSelect?: () => void;
}) {
  const marker = useId();
  const line = lineInView(useViewport(), through, direction, EDGE);
  if (!line) return null;

  return (
    <>
      {line.ahead && <Arrowhead id={marker} color={color} />}
      <Segment
        from={line.from}
        to={line.to}
        stroke={color}
        strokeWidth={strokeWidth}
        markerEnd={line.ahead ? `url(#${marker})` : undefined}
        onSelect={onSelect}
      />
      {line.ahead && (
        <DiagramLabel at={{ x: line.to.x + labelOffset.x, y: line.to.y + labelOffset.y }} anchor={anchor} color={color}>
          {label}
        </DiagramLabel>
      )}
    </>
  );
}

/** How far the tick range runs either way from an axis's origin, in units. */
const MAX_TICKS = 200;

/** Which units are marked, as the diagram zooms out: every one, every other, every fifth… */
const TICK_STEPS = [1, 2, 5, 10, 20, 50];

/** The fewest pixels between marks, so their numbers don't run together. */
const MIN_TICK_GAP = 28;

/**
 * Small marks across an axis at each whole unit, `direction` being one unit
 * along it in S, with the unit's number to its `side` when `numbers` is on.
 */
function Ticks({
  origin,
  direction,
  color,
  numbers,
  side,
}: {
  origin: SpacetimeEvent;
  direction: SpacetimeEvent;
  color: string;
  numbers: boolean;
  side: "left" | "below";
}) {
  const view = useViewport();
  // A unit vector across the axis on screen (y runs down).
  const length = Math.hypot(direction.x, direction.ct);
  const across = { x: direction.ct / length, y: direction.x / length };
  // Zoomed out, every unit is too close to the next to mark: mark every 2, 5, 10… instead.
  const spacing = Math.hypot(direction.x, direction.ct) * view.unit;
  const every = TICK_STEPS.find((s) => s * spacing >= MIN_TICK_GAP) ?? TICK_STEPS[TICK_STEPS.length - 1];
  const marks = [];
  for (let k = -MAX_TICKS; k <= MAX_TICKS; k += 1) {
    if (k === 0 || k % every !== 0) continue;
    const p = toScreen(view, { x: origin.x + k * direction.x, ct: origin.ct + k * direction.ct });
    if (p.x < 0 || p.x > view.width || p.y < 0 || p.y > view.height) continue;
    marks.push(
      <g key={k}>
        <line
          x1={p.x - across.x * 4}
          y1={p.y - across.y * 4}
          x2={p.x + across.x * 4}
          y2={p.y + across.y * 4}
          stroke={color}
          strokeWidth={1.25}
          strokeOpacity={0.75}
        />
        {numbers && (
          <text
            x={side === "left" ? p.x - 8 : p.x}
            y={side === "left" ? p.y + 3.5 : p.y + 16}
            textAnchor={side === "left" ? "end" : "middle"}
            fill={color}
            className="text-xs tabular-nums select-none"
          >
            {formatNumber(k, 0)}
          </text>
        )}
      </g>,
    );
  }
  return <g className="pointer-events-none">{marks}</g>;
}

const scaled = (v: SpacetimeEvent, k: number): SpacetimeEvent => ({ x: v.x * k, ct: v.ct * k });
