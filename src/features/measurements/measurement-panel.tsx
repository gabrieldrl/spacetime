"use client";

import { Why } from "@/features/learn/why";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldValue } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { formatInterval, formatLength, formatTime } from "@/lib/units";
import { isGalilean } from "@/lib/kinematics";
import { intervalKind, toFrame, type Inertial } from "@/lib/lorentz";
import type { SpacetimeEvent } from "@/lib/spacetime";
import type { Frame } from "@/engine/model/frame";
import { MEASURE_COLOR, deltaNames, separation } from "@/engine/model/measurement";
import { ProperLength, ProperTime } from "./proper";

const KINDS = {
  timelike: "Timelike: one could cause the other",
  spacelike: "Spacelike: some frame sees them at the same time",
  lightlike: "Lightlike: a light signal links them",
};

/**
 * The inspector for a measurement: the distance and time between its ends
 * in the frame time is kept in, and the spacetime interval, which is the
 * same in every frame. Between two points, it also says which happens
 * first in each frame, which frames can disagree on when the interval is
 * spacelike: the relativity of simultaneity. It names the proper time between
 * two events (time dilation), or the proper length between two objects at
 * rest relative to each other (length contraction).
 */
export function MeasurementPanel({
  name,
  from,
  to,
  observer,
  observerName,
  primes,
  movingEnds,
  ends,
  endFrames,
  frames,
  onDelete,
  onClose,
}: {
  name: string;
  from: SpacetimeEvent;
  to: SpacetimeEvent;
  observer: Inertial;
  observerName: string;
  primes: string;
  /** Whether either end is a frame's object, measured where it is now. */
  movingEnds: boolean;
  /** The names of the two ends. */
  ends: [string, string];
  /** The frames whose objects the ends are, for an end that's a frame. */
  endFrames: [Frame | null, Frame | null];
  /** Every frame, S included, to say which end happens first in each. */
  frames: { id: string; name: string; frame: Inertial }[];
  onDelete: () => void;
  onClose: () => void;
}) {
  const { dx, dct, s2 } = separation(observer, from, to);
  const names = deltaNames(primes);
  const galilean = isGalilean();

  return (
    <Panel
      label={`Measurement ${name}`}
      title={name}
      subtitle="Measurement"
      swatch={MEASURE_COLOR}
      onClose={onClose}
      className="w-72"
      footer={
        <Button tone="danger" onClick={onDelete}>
          <Trash2 className="size-4" aria-hidden />
          Delete measurement
        </Button>
      }
    >
      <div className="space-y-4">
        <p className="text-muted">
          Measured in <i>{observerName}</i>
          {movingEnds && <>, with each frame&rsquo;s object where it is at its &ldquo;now&rdquo;</>}.
        </p>
        <Field label={<span className="italic">{names.dx}</span>} hint="Distance">
          <FieldValue>{formatLength(dx)}</FieldValue>
        </Field>
        <Field label={<span className="italic">{names.dct}</span>} hint="Time between">
          <FieldValue>{formatTime(dct)}</FieldValue>
        </Field>
        {galilean ? (
          <p className="text-xs text-muted">
            In Galilean relativity time is the same in every frame, so every frame measures the same time between
            these, and the same distance between things at the same moment. There&rsquo;s no time dilation or length
            contraction.
          </p>
        ) : (
          <>
            <Why concept="interval">
              {(why) => (
                <Field label={<>(Δs)²{why}</>} hint="(cΔt)² − Δx², the same in every frame">
                  <FieldValue>{formatInterval(s2)}</FieldValue>
                </Field>
              )}
            </Why>
            <p className="text-xs text-muted">{KINDS[intervalKind(s2)]}</p>
          </>
        )}

        {!movingEnds && !galilean && (
          <ProperTime
            from={from}
            to={to}
            observer={observer}
            observerName={observerName}
            dctName={names.dct}
            frames={frames}
          />
        )}
        {endFrames[0] && endFrames[1] && !galilean && (
          <ProperLength
            ends={[endFrames[0], endFrames[1]]}
            observer={observer}
            observerName={observerName}
            dxName={names.dx}
            dx={dx}
          />
        )}

        {!movingEnds && (
          <div className="space-y-2 border-t border-black/10 pt-3 dark:border-white/10">
            <Why concept="simultaneity">
              {(why) => <div className="font-medium text-neutral-900 dark:text-white">Which happens first?{why}</div>}
            </Why>
            {frames.map(({ id, name, frame }) => {
              const dct = toFrame(frame, to).ct - toFrame(frame, from).ct;
              return (
                <Field key={id} label={<span className="italic">In {name}</span>}>
                  <FieldValue>
                    {Math.abs(dct) < 1e-6
                      ? "Same time"
                      : `${dct > 0 ? ends[0] : ends[1]} first, by ${formatTime(Math.abs(dct))}`}
                  </FieldValue>
                </Field>
              );
            })}
          </div>
        )}
      </div>
    </Panel>
  );
}
