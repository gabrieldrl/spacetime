import type { ComponentProps } from "react";
import type { SpacetimeEvent } from "@/lib/spacetime";
import { lineInView } from "@/lib/viewport";
import { Segment } from "./segment";
import { useViewport } from "./viewport-context";

/**
 * The whole straight line through the event `through` along `direction`
 * (both in S), across the diagram: a light ray, a worldline, an axis.
 */
export function SpacetimeLine({
  through,
  direction,
  ...props
}: { through: SpacetimeEvent; direction: SpacetimeEvent } & Omit<ComponentProps<typeof Segment>, "from" | "to" | "direction">) {
  const line = lineInView(useViewport(), through, direction);
  return line ? <Segment from={line.from} to={line.to} {...props} /> : null;
}
