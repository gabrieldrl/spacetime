import { Halo } from "@/components/diagram/guides";
import { SpacetimeLine } from "@/components/diagram/spacetime-line";
import { useViewport } from "@/components/diagram/viewport-context";
import { formatTime } from "@/lib/units";
import { axisDirection } from "@/lib/lines";
import { fromFrame, type Inertial } from "@/lib/lorentz";
import { lineInView } from "@/lib/viewport";

/**
 * "Now" for `frame`: every event it says happens at time `tau`, a line
 * parallel to its space axis, labelled at the left (the inspector sits on the right). In a moving frame it
 * tilts, which is the relativity of simultaneity.
 */
export function SimultaneityLine({
  frame,
  tau,
  color,
  timeLabel,
}: {
  frame: Inertial;
  tau: number;
  color: string;
  timeLabel: string;
}) {
  const view = useViewport();
  const through = fromFrame(frame, { x: 0, ct: tau });
  const direction = axisDirection(frame.beta, "space");
  const end = lineInView(view, through, direction, 0);

  return (
    <g className="pointer-events-none" opacity={0.6}>
      <SpacetimeLine through={through} direction={direction} stroke={color} strokeWidth={1} strokeDasharray="8 6" />
      {end && (
        <g fill={color} className="text-xs font-medium tabular-nums select-none">
          <Halo x={end.from.x + 8} y={end.from.y - 8}>{`now: ${timeLabel} = ${formatTime(tau)}`}</Halo>
        </g>
      )}
    </g>
  );
}
