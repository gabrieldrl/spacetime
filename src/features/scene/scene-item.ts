import type { ReactNode } from "react";
import type { ItemKind } from "@/lib/items";

/**
 * One thing on the diagram, as the components panel lists it. Each feature
 * describes its own things this way, so the panel works for every kind.
 */
export type SceneItem = {
  kind: ItemKind;
  id: string;
  /** Its name as shown, and as text for screen readers. */
  name: ReactNode;
  label: string;
  /** A short fact beside the name, such as a frame's velocity. */
  detail?: ReactNode;
  color: string;
  visible: boolean;
};
