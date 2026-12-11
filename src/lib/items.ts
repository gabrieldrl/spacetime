/** The kinds of thing that can be on the diagram. Add to it as new kinds come in. */
export type ItemKind = "frame" | "event" | "line" | "measurement";

/** One thing on the diagram, by its kind and id: what's selected, or what a measurement is between. */
export type ItemRef = { kind: ItemKind; id: string };

export const sameItem = (a: ItemRef | null | undefined, b: ItemRef | null | undefined) =>
  !!a && !!b && a.kind === b.kind && a.id === b.id;

/** A frame's two axes: its time axis (ct′) and its space axis (x′). */
export type Axis = "time" | "space";

/** A straight line on the diagram that points can sit where two of meet: a drawn line, or one of a frame's axes (S's id is "s"). */
export type LineRef = { kind: "line"; id: string } | { kind: "axis"; frameId: string; axis: Axis };

export const sameLine = (a: LineRef, b: LineRef) =>
  a.kind === "line" ? b.kind === "line" && a.id === b.id : b.kind === "axis" && a.frameId === b.frameId && a.axis === b.axis;
