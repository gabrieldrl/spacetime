import { SpacetimeLine } from "@/components/diagram/spacetime-line";
import { ORIGIN, type SpacetimeEvent } from "@/lib/spacetime";

/** Light's colour on the diagram, kept for light alone. */
import { LIGHT_COLOR } from "@/engine/model/line";

export { LIGHT_COLOR };

/** The paths of light through the event `through`, x = ±ct about it, dashed at 45°. */
export function LightLines({ through = ORIGIN }: { through?: SpacetimeEvent }) {
  return (
    <g stroke={LIGHT_COLOR} strokeWidth={1.5} strokeDasharray="6 5">
      <SpacetimeLine through={through} direction={{ x: 1, ct: 1 }} />
      <SpacetimeLine through={through} direction={{ x: -1, ct: 1 }} />
    </g>
  );
}
