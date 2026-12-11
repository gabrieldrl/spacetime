import { formatNumber } from "./format";

/**
 * Real units for the diagram. One unit along either axis is one `length`
 * (x, and ct as a distance light travels), and ct of one unit is a time t of
 * `timePerUnit` `time`s. Light-years go with years and light-seconds with
 * seconds, one for one; a kilometre of light takes 3.34 µs.
 */
export type UnitSystem = {
  id: "diagram" | "ly" | "ls" | "km";
  label: string;
  /** The unit of x and ct, or null for plain diagram units. */
  length: string | null;
  /** The unit of t, or null to show ct instead. */
  time: string | null;
  timePerUnit: number;
};

export const UNIT_SYSTEMS: UnitSystem[] = [
  { id: "diagram", label: "Diagram units", length: null, time: null, timePerUnit: 1 },
  { id: "ly", label: "Light-years, years", length: "ly", time: "yr", timePerUnit: 1 },
  { id: "ls", label: "Light-seconds, seconds", length: "ls", time: "s", timePerUnit: 1 },
  // 1 km ÷ 299,792,458 m/s = 3.33564 µs.
  { id: "km", label: "Kilometres, microseconds", length: "km", time: "µs", timePerUnit: 1e9 / 299_792_458 },
];

let current: UnitSystem = UNIT_SYSTEMS[0];

/** The units numbers are shown in. Set by the app's root as it renders, like the relativity. */
export const units = () => current;

export function setUnits(id: UnitSystem["id"]) {
  current = UNIT_SYSTEMS.find((u) => u.id === id) ?? UNIT_SYSTEMS[0];
}

/** What a time is called in a readout: t′ with real units, or ct′. */
export const timeSymbol = (primes: string) => (current.time ? `t${primes}` : `ct${primes}`);

/** What a time between two events is called: Δt′ with real units, or cΔt′. */
export const timeDeltaSymbol = (primes: string) => (current.time ? `Δt${primes}` : `cΔt${primes}`);

/** ct, in diagram units, as a time t in the time unit. */
export const toTime = (ct: number) => ct * current.timePerUnit;

/** A time t in the time unit, as ct in diagram units. */
export const fromTime = (t: number) => t / current.timePerUnit;

/** A distance with its unit: "3.00 ly". */
export const formatLength = (value: number, digits = 2) =>
  current.length ? `${formatNumber(value, digits)} ${current.length}` : formatNumber(value, digits);

/** A ct as a time with its unit, "3.00 yr", or as ct in diagram units. */
export const formatTime = (ct: number, digits = 2) =>
  current.time ? `${formatNumber(toTime(ct), digits)} ${current.time}` : formatNumber(ct, digits);

/** A spacetime interval (Δs)², in the length unit squared. */
export const formatInterval = (s2: number) =>
  current.length ? `${formatNumber(s2)} ${current.length}²` : formatNumber(s2);

/** What to add to an axis's name for its unit: " (ly)". */
export const axisUnit = () => (current.length ? ` (${current.length})` : "");
