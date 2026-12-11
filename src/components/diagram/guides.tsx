import { formatLength, formatTime } from "@/lib/units";
import { axisDirection } from "@/lib/lines";
import { fromFrame, toFrame, type Inertial } from "@/lib/lorentz";
import type { Point } from "@/lib/geometry";
import type { SpacetimeEvent } from "@/lib/spacetime";
import { toScreen } from "@/lib/viewport";
import { Segment } from "./segment";
import { useViewport } from "./viewport-context";

/**
 * Dotted lines from an event to `frame`'s axes, to read its coordinates off
 * them: parallel to the space axis to meet the time axis, and parallel to the
 * time axis to meet the space axis. In a moving frame these lines lean with
 * its axes. With `labels`, it writes the coordinates where the lines meet the
 * axes. With `axes="time"`, only the line to the time axis is drawn.
 */
export function CoordinateGuides({
  event,
  frame,
  color,
  labels,
  axes = "both",
}: {
  event: SpacetimeEvent;
  frame: Inertial;
  color: string;
  labels?: { time: string; space: string };
  axes?: "both" | "time";
}) {
  const view = useViewport();
  const coords = toFrame(frame, event);
  const at = toScreen(view, event);
  const onTimeAxis = toScreen(view, fromFrame(frame, { x: 0, ct: coords.ct }));
  const onSpaceAxis = toScreen(view, fromFrame(frame, { x: coords.x, ct: 0 }));
  const line = { stroke: color, strokeWidth: 1.5, strokeDasharray: "1 4", strokeLinecap: "round" as const, strokeOpacity: 0.75 };

  return (
    <g className="pointer-events-none">
      <Segment from={at} to={onTimeAxis} {...line} />
      {axes === "both" && <Segment from={at} to={onSpaceAxis} {...line} />}
      {labels && (
        <g fill={color} className="text-xs tabular-nums select-none">
          <circle cx={onTimeAxis.x} cy={onTimeAxis.y} r={2.5} />
          {axes === "both" && <circle cx={onSpaceAxis.x} cy={onSpaceAxis.y} r={2.5} />}
          <Halo x={onTimeAxis.x - 7} y={onTimeAxis.y + 4} anchor="end">
            {`${labels.time} = ${formatTime(coords.ct)}`}
          </Halo>
          {axes === "both" && (
            <Halo {...spaceLabelAt(onSpaceAxis, axisDirection(frame.beta, "space"))}>{`${labels.space} = ${formatLength(coords.x)}`}</Halo>
          )}
        </g>
      )}
    </g>
  );
}

/**
 * Where to write the space coordinate, by where its guide meets the space
 * axis: under a flat axis, centred; beside a tilted one, on the side away
 * from the axis and the guide, so neither runs through the text.
 */
function spaceLabelAt(foot: Point, axis: SpacetimeEvent) {
  const slope = axis.ct / axis.x;
  if (Math.abs(slope) < 0.02) return { x: foot.x, y: foot.y + 18, anchor: "middle" as const };
  // Rising to the right, the space below and right of the axis is clear; falling, below and left.
  return slope > 0
    ? { x: foot.x + 6, y: foot.y + 16, anchor: "start" as const }
    : { x: foot.x - 6, y: foot.y + 16, anchor: "end" as const };
}

/** Text with an outline in the page's background colour, so it reads over lines. */
export function Halo({
  x,
  y,
  anchor = "start",
  children,
}: {
  x: number;
  y: number;
  anchor?: "start" | "middle" | "end";
  children: string;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      stroke="var(--background)"
      strokeWidth={4}
      strokeLinejoin="round"
      paintOrder="stroke"
    >
      {children}
    </text>
  );
}
