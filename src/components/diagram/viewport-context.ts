import { createContext, use } from "react";
import type { Viewport } from "@/lib/viewport";

export const ViewportContext = createContext<Viewport | null>(null);

/** The viewport of the diagram this is drawn in, to place things in S's coordinates. */
export function useViewport() {
  const view = use(ViewportContext);
  if (!view) throw new Error("useViewport must be used inside a DiagramCanvas");
  return view;
}
