"use client";

import { useEffect, useEffectEvent, useRef, type PointerEvent, type ReactNode } from "react";
import type { Point } from "@/lib/geometry";
import type { Viewport } from "@/lib/viewport";
import type { DiagramPointer, DiagramTool } from "./tool";
import { ViewportContext } from "./viewport-context";

/** Safari's trackpad pinch, which it sends as gestures rather than wheel events. */
type GestureEvent = UIEvent & { scale: number; clientX: number; clientY: number };

/**
 * The diagram's SVG, sized to `view`. It passes pointer events to the active
 * `tool`, draws the tool's overlay over `children`, and gives everything
 * inside the viewport through `useViewport`. Scrolling over it calls
 * `onScroll` with how far, in pixels; pinching, or scrolling with ⌘ or Ctrl
 * held, calls `onZoom` with how much bigger to make it, at `at`, the point
 * under the pointer.
 */
export function DiagramCanvas({
  view,
  tool,
  title,
  onScroll,
  onZoom,
  children,
}: {
  view: Viewport;
  tool: DiagramTool;
  title: string;
  onScroll?: (by: Point) => void;
  onZoom?: (factor: number, at: Point) => void;
  children: ReactNode;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const local = (clientX: number, clientY: number): Point => {
    const box = ref.current!.getBoundingClientRect();
    return { x: clientX - box.left, y: clientY - box.top };
  };

  const onWheel = useEffectEvent((event: WheelEvent) => {
    event.preventDefault();
    // Lines and pages, from a mouse wheel, as pixels.
    const step = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? view.height : 1;
    // A trackpad pinch comes as a wheel with Ctrl held.
    if (event.ctrlKey || event.metaKey) onZoom?.(Math.exp(-event.deltaY * step * 0.01), local(event.clientX, event.clientY));
    else onScroll?.({ x: event.deltaX * step, y: event.deltaY * step });
  });
  const pinched = useRef(1);
  const onGestureStart = useEffectEvent((event: GestureEvent) => {
    event.preventDefault();
    pinched.current = 1;
  });
  const onGestureChange = useEffectEvent((event: GestureEvent) => {
    event.preventDefault();
    onZoom?.(event.scale / pinched.current, local(event.clientX, event.clientY));
    pinched.current = event.scale;
  });

  // Wheel listeners added through React are passive, so they can't stop the page scrolling or zooming.
  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const wheel = (event: WheelEvent) => onWheel(event);
    const start = (event: Event) => onGestureStart(event as GestureEvent);
    const change = (event: Event) => onGestureChange(event as GestureEvent);
    svg.addEventListener("wheel", wheel, { passive: false });
    svg.addEventListener("gesturestart", start);
    svg.addEventListener("gesturechange", change);
    return () => {
      svg.removeEventListener("wheel", wheel);
      svg.removeEventListener("gesturestart", start);
      svg.removeEventListener("gesturechange", change);
    };
  }, []);

  const pointer = (event: PointerEvent<SVGSVGElement>): DiagramPointer => {
    const box = event.currentTarget.getBoundingClientRect();
    return { event, point: { x: event.clientX - box.left, y: event.clientY - box.top }, view };
  };

  return (
    <ViewportContext value={view}>
      <svg
        ref={ref}
        width={view.width}
        height={view.height}
        className="block touch-none select-none"
        style={{ cursor: tool.cursor }}
        role="img"
        // A label rather than <title>, which browsers show as a tooltip under the pointer.
        aria-label={title}
        onPointerDown={(event) => tool.onPointerDown?.(pointer(event))}
        onPointerMove={(event) => tool.onPointerMove?.(pointer(event))}
        onPointerUp={(event) => tool.onPointerUp?.(pointer(event))}
        onPointerCancel={(event) => tool.onPointerUp?.(pointer(event))}
        onPointerLeave={() => tool.onPointerLeave?.()}
      >
        {children}
        {tool.overlay}
      </svg>
    </ViewportContext>
  );
}
