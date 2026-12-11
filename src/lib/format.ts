/**
 * A number to `digits` places, with a true minus sign (−, not a hyphen),
 * and without a stray one on a value that rounds to zero.
 */
export function formatNumber(value: number, digits = 2) {
  const rounded = Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value;
  return rounded.toFixed(digits).replace("-", "\u2212");
}
