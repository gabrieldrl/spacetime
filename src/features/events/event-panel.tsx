"use client";

import { LinkBroken, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldValue } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { Panel } from "@/components/ui/panel";
import { TextField } from "@/components/ui/text-field";
import { FRAME_S, frameName, readoutLabels, type Frame } from "@/engine/model/frame";
import { formatLength, formatTime, fromTime, toTime, units } from "@/lib/units";
import { fromFrame, toFrame, type Inertial } from "@/lib/lorentz";
import type { SpacetimeEvent } from "@/lib/spacetime";
import { EVENT_COLOR, eventDisplayName, eventName, type MarkedEvent } from "@/engine/model/event";
import { FrameSighting, WhoSeesFirst } from "./sightings";

/**
 * The inspector for an event: its name, where and when it is in S, and where
 * and when it is in every other frame, by the Lorentz transformation. A free
 * event's coordinates can be typed in any frame; one pinned where two lines cross
 * says which, and can be unpinned to stay where it is. It also says, in
 * sentences, who sees the event first (S, at its origin, and each frame's
 * object), timed in the `observer` frame, and what each frame makes of it.
 */
export function EventPanel({
  event,
  at,
  crossing,
  frames,
  observer,
  onChange,
  onDetach,
  onDelete,
  onClose,
}: {
  event: MarkedEvent;
  /** Where it is now, or null if its two lines don't meet. */
  at: SpacetimeEvent | null;
  /** The names of the two lines it sits where they cross, if it's at a crossing. */
  crossing: [string, string] | null;
  frames: Frame[];
  /** The frame time is kept in, to say whose object sees the event first. */
  observer: { frame: Inertial; name: string; timeLabel: string };
  onChange: (change: Partial<MarkedEvent>) => void;
  onDetach: () => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const name = eventDisplayName(event);
  // A free event can be moved by typing its coordinates in any frame; a pinned one sits where its lines cross.
  const move =
    event.place.type === "free" ? (to: SpacetimeEvent) => onChange({ place: { type: "free", at: to } }) : undefined;

  return (
    <Panel
      label={`Event ${name}`}
      title={name}
      subtitle="Event"
      swatch={EVENT_COLOR}
      onClose={onClose}
      className="w-80"
      footer={
        <Button tone="danger" onClick={onDelete}>
          <Trash2 className="size-4" aria-hidden />
          Delete {name}
        </Button>
      }
    >
      <div className="space-y-4">
        <Field label="Name">
          <TextField
            aria-label={`Name of ${eventName(event.n)}`}
            value={event.name ?? ""}
            placeholder={eventName(event.n)}
            onChange={(change) => onChange({ name: change.target.value })}
            className="w-36"
          />
        </Field>

        {crossing && at && (
          <div className="flex items-start justify-between gap-3">
            <p className="text-muted">
              Pinned where <span className="text-neutral-900 dark:text-white">{crossing[0]}</span> meets{" "}
              <span className="text-neutral-900 dark:text-white">{crossing[1]}</span>, so it moves when they do.
            </p>
            <Button onClick={onDetach} className="!w-auto shrink-0 px-2.5 py-1">
              <LinkBroken className="size-3.5" aria-hidden />
              Unpin
            </Button>
          </div>
        )}
        {crossing && !at && (
          <p className="text-muted">
            <span className="text-neutral-900 dark:text-white">{crossing[0]}</span> and{" "}
            <span className="text-neutral-900 dark:text-white">{crossing[1]}</span> are parallel, so this event has
            nowhere to be. Change one of them so they cross, or delete this event.
          </p>
        )}

        <Coordinates label="In S" frame={FRAME_S} at={at} onMove={move} />

        {at && (
          <div className="text-muted">
            <FrameSighting name={name} frame={FRAME_S} at={at} />
          </div>
        )}

        {at && frames.length > 0 && (
          <div className="space-y-1.5 border-t border-black/10 pt-3 dark:border-white/10">
            <div className="font-medium text-neutral-900 dark:text-white">Who sees it first?</div>
            <div className="text-muted">
              <WhoSeesFirst
                name={name}
                at={at}
                frames={[FRAME_S, ...frames]}
                observer={observer.frame}
                observerName={observer.name}
                timeLabel={observer.timeLabel}
              />
            </div>
          </div>
        )}

        {frames.map((frame) => (
          <div key={frame.id} className="space-y-1.5">
            <Coordinates
              label={<span>In <i>{frameName(frame.n)}</i></span>}
              hint={frame.name?.trim() || "Lorentz transformation"}
              frame={frame}
              at={at}
              onMove={move}
            />
            {at && (
              <div className="text-muted">
                <FrameSighting name={name} frame={frame} at={at} />
              </div>
            )}
          </div>
        ))}
      </div>
    </Panel>
  );
}

/**
 * Where and when the event is in `frame`. With `onMove` (a free event), the
 * two coordinates can be typed in that frame, and the event moves to match,
 * by the inverse Lorentz transformation.
 */
function Coordinates({
  label,
  hint,
  frame,
  at,
  onMove,
}: {
  label: ReactNode;
  hint?: string;
  frame: Frame;
  at: SpacetimeEvent | null;
  onMove?: (at: SpacetimeEvent) => void;
}) {
  const labels = readoutLabels(frame.n);
  const local = at && toFrame(frame, at);
  const { length, time } = units();
  return (
    <Field label={label} hint={hint}>
      {local && onMove ? (
        <div className="flex items-center gap-1.5">
          <NumberField
            label={`${labels.space} in ${frameName(frame.n)}`}
            prefix={labels.space}
            suffix={length ?? undefined}
            value={local.x}
            digits={2}
            onCommit={(x) => onMove(fromFrame(frame, { x, ct: local.ct }))}
          />
          <NumberField
            label={`${labels.time} in ${frameName(frame.n)}`}
            prefix={labels.time}
            suffix={time ?? undefined}
            value={toTime(local.ct)}
            digits={2}
            onCommit={(t) => onMove(fromFrame(frame, { x: local.x, ct: fromTime(t) }))}
          />
        </div>
      ) : local ? (
        <FieldValue>
          <span className="italic">{labels.space}</span> {formatLength(local.x)}
          <span className="ml-2.5 italic">{labels.time}</span> {formatTime(local.ct)}
        </FieldValue>
      ) : (
        <span className="text-muted">None</span>
      )}
    </Field>
  );
}
