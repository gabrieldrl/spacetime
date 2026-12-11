/**
 * An event: a place and a time, as x and ct in units, in S's coordinates.
 * Also used for a direction in spacetime, such as along an axis.
 */
export type SpacetimeEvent = { x: number; ct: number };

export const ORIGIN: SpacetimeEvent = { x: 0, ct: 0 };
