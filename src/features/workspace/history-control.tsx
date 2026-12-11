"use client";

import { Redo2, Undo2 } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Toolbar, ToolbarAction } from "@/components/ui/toolbar";

/** Whether this is a Mac, which writes the shortcuts with ⌘; false while rendering on the server. */
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);
const never = () => () => {};

/** Undo and redo, upright in the diagram's bottom-left corner. */
export function HistoryControl({
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}: {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}) {
  const mac = useSyncExternalStore(never, isMac, () => false);
  return (
    <Toolbar label="History" orientation="vertical">
      <ToolbarAction label="Undo" shortcut={mac ? "⌘Z" : "Ctrl+Z"} tooltipSide="right" disabled={!canUndo} onClick={onUndo}>
        <Undo2 className="size-4" strokeWidth={2} aria-hidden />
      </ToolbarAction>
      <ToolbarAction label="Redo" shortcut={mac ? "⇧⌘Z" : "Ctrl+Y"} tooltipSide="right" disabled={!canRedo} onClick={onRedo}>
        <Redo2 className="size-4" strokeWidth={2} aria-hidden />
      </ToolbarAction>
    </Toolbar>
  );
}
