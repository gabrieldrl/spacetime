import { clamp, type Point } from "@/lib/geometry";
import { useViewport } from "./viewport-context";

/** Italic text on the diagram, such as an axis's name, kept inside the view however near the edge `at` is. */
export function DiagramLabel({
  at,
  anchor = "start",
  color,
  children,
}: {
  at: Point;
  anchor?: "start" | "end";
  color: string;
  children: string;
}) {
  const view = useViewport();
  return (
    <text
      x={clamp(at.x, 24, view.width - 24)}
      y={clamp(at.y, 18, view.height - 8)}
      textAnchor={anchor}
      fill={color}
      className="pointer-events-none text-base italic select-none"
    >
      {children}
    </text>
  );
}
