import type { LucideIcon } from "lucide-react";
import type { PointerEvent, ReactNode } from "react";
import type { Point } from "@/lib/geometry";
import type { ItemKind, ItemRef } from "@/lib/items";
import type { Viewport } from "@/lib/viewport";

/** A pointer event on the diagram, where it is in pixels, and the viewport to turn that into an event in S. */
export type DiagramPointer = { event: PointerEvent<SVGSVGElement>; point: Point; view: Viewport };

/**
 * What the pointer does on the diagram. A tool handles its own pointer
 * events, and can draw an overlay (such as a preview) while it's active.
 * The toolbar shows it as `icon`, and the `shortcut` key picks it.
 */
export type DiagramTool = {
  id: string;
  label: string;
  icon: LucideIcon;
  /** A lowercase key, as `KeyboardEvent.key` gives it. */
  shortcut?: string;
  /** A CSS cursor for the diagram while this tool is active. */
  cursor?: string;
  onPointerDown?: (pointer: DiagramPointer) => void;
  onPointerMove?: (pointer: DiagramPointer) => void;
  onPointerUp?: (pointer: DiagramPointer) => void;
  onPointerLeave?: () => void;
  /** The kinds of thing on the diagram this tool can pick by clicking them, and what it does when one is picked. */
  picks?: ItemKind[];
  onPickItem?: (item: ItemRef) => void;
  /** Called when another tool takes over, to drop anything half done. */
  onDeactivate?: () => void;
  overlay?: ReactNode;
};
