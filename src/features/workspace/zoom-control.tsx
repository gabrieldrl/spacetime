"use client";

import { Minus, Plus } from "lucide-react";
import { Toolbar, ToolbarAction } from "@/components/ui/toolbar";
import { MAX_ZOOM, MIN_ZOOM } from "@/lib/viewport";

/**
 * Zooming in and out, upright in the diagram's corner, with how far it's
 * zoomed between. Pressing that puts the diagram back as it started.
 */
export function ZoomControl({
  zoom,
  onZoomIn,
  onZoomOut,
  onReset,
}: {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}) {
  return (
    <Toolbar label="Zoom" orientation="vertical">
      <ToolbarAction label="Zoom in" shortcut="+" tooltipSide="left" disabled={zoom >= MAX_ZOOM} onClick={onZoomIn}>
        <Plus className="size-4" strokeWidth={2} aria-hidden />
      </ToolbarAction>
      <ToolbarAction label={`Reset view (zoomed to ${Math.round(zoom * 100)}%)`} shortcut="0" tooltipSide="left" onClick={onReset}>
        <span className="text-[0.6875rem] font-medium tabular-nums" aria-hidden>
          {Math.round(zoom * 100)}%
        </span>
      </ToolbarAction>
      <ToolbarAction label="Zoom out" shortcut="−" tooltipSide="left" disabled={zoom <= MIN_ZOOM} onClick={onZoomOut}>
        <Minus className="size-4" strokeWidth={2} aria-hidden />
      </ToolbarAction>
    </Toolbar>
  );
}
