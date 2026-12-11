import { MeasureLine } from "@/components/diagram/measure-line";
import { formatLength, formatTime } from "@/lib/units";
import type { ItemRef } from "@/lib/items";
import type { Inertial } from "@/lib/lorentz";
import type { SpacetimeEvent } from "@/lib/spacetime";
import { MEASURE_COLOR, deltaNames, separation, type Measurement } from "@/engine/model/measurement";

/**
 * Every visible measurement, as a ruler between its two ends labelled with
 * the distance in the `observer` frame (and the time between them, when
 * that frame doesn't see them at the same time).
 */
export function MeasurementsLayer({
  measurements,
  resolve,
  observer,
  primes,
  isSelected,
  onPick,
}: {
  measurements: Measurement[];
  resolve: (item: ItemRef) => SpacetimeEvent | null;
  observer: Inertial;
  primes: string;
  isSelected: (item: ItemRef) => boolean;
  onPick?: (item: ItemRef) => void;
}) {
  const names = deltaNames(primes);
  return measurements
    .filter((m) => m.visible)
    .map((m) => {
      const from = resolve(m.a);
      const to = resolve(m.b);
      if (!from || !to) return null;
      const { dx, dct } = separation(observer, from, to);
      const label =
        dct < 1e-6
          ? `${names.dx} = ${formatLength(dx)}`
          : `${names.dx} = ${formatLength(dx)}, ${names.dct} = ${formatTime(dct)}`;
      const item: ItemRef = { kind: "measurement", id: m.id };
      return (
        <MeasureLine
          key={m.id}
          from={from}
          to={to}
          label={label}
          color={MEASURE_COLOR}
          selected={isSelected(item)}
          onSelect={onPick && (() => onPick(item))}
        />
      );
    });
}
