import type { ComponentProps } from "react";
import type { Point } from "@/lib/geometry";

/**
 * A straight line on the diagram between two points in pixels. With
 * `onSelect`, a wider invisible line around it makes it easy to click.
 */
export function Segment({
  from,
  to,
  onSelect,
  ...props
}: { from: Point; to: Point; onSelect?: () => void } & Omit<
  ComponentProps<"line">,
  "x1" | "y1" | "x2" | "y2" | "from" | "to" | "onSelect"
>) {
  return (
    <>
      <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} {...props} />
      {onSelect && (
        <line
          x1={from.x}
          y1={from.y}
          x2={to.x}
          y2={to.y}
          stroke="transparent"
          strokeWidth={14}
          className="cursor-pointer"
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            // So the tool underneath doesn't take the click too.
            event.stopPropagation();
            onSelect();
          }}
        />
      )}
    </>
  );
}
