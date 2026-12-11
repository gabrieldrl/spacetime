const relative = new Intl.RelativeTimeFormat("en-GB", { numeric: "auto" });

const STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 3600_000],
  ["month", 30 * 24 * 3600_000],
  ["week", 7 * 24 * 3600_000],
  ["day", 24 * 3600_000],
  ["hour", 3600_000],
  ["minute", 60_000],
];

/** How long ago `then` was, at `now`, both in ms: "just now", "5 minutes ago", "yesterday". */
export function timeAgo(then: number, now: number) {
  const ago = now - then;
  if (ago < 60_000) return "just now";
  const [unit, size] = STEPS.find(([, size]) => ago >= size) ?? STEPS[STEPS.length - 1];
  return relative.format(-Math.floor(ago / size), unit);
}
