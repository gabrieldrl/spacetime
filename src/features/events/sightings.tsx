import { Fragment, type ReactNode } from "react";
import { frameDisplayName, readoutLabels, type Frame } from "@/engine/model/frame";
import { formatLength, formatTime } from "@/lib/units";
import { lightReaches, originWorldline, toFrame, type Inertial } from "@/lib/lorentz";
import type { SpacetimeEvent } from "@/lib/spacetime";

/** Closer than this, two times or places count as the same. */
const SAME = 1e-6;

/**
 * What a frame makes of an event: where and when it says the event happens,
 * in its own coordinates, and when its object sees it, when the event's light
 * reaches it, by the object's own clock. In special relativity light crosses
 * the gap at c in every frame, so seeing comes |x′| after happening.
 */
export function sighting(frame: Frame, at: SpacetimeEvent) {
  const seenEvent = lightReaches(originWorldline(frame), at);
  return { local: toFrame(frame, at), seenAt: toFrame(frame, seenEvent).ct, seenEvent };
}

/** "a", "a and b", "a, b and c", for sentences with markup in them. */
function joined(nodes: ReactNode[]) {
  return nodes.map((node, i) => (
    <Fragment key={i}>
      {i > 0 && (i === nodes.length - 1 ? " and " : ", ")}
      {node}
    </Fragment>
  ));
}

/** "ct′ = 3.71", or "t′ = 3.71 yr" with real units. */
const Time = ({ label, value }: { label: string; value: number }) => (
  <>
    <i>{label}</i> = {formatTime(value)}
  </>
);

/**
 * Who sees the event first: the order its light reaches each frame's
 * object, timed in `observer`, the frame the diagram keeps time in. Objects
 * it reaches at the same moment are named together.
 */
export function WhoSeesFirst({
  name,
  at,
  frames,
  observer,
  observerName,
  timeLabel,
}: {
  name: string;
  at: SpacetimeEvent;
  frames: Frame[];
  observer: Inertial;
  observerName: string;
  timeLabel: string;
}) {
  const sorted = frames
    .map((frame) => ({ frame, t: toFrame(observer, sighting(frame, at).seenEvent).ct }))
    .sort((a, b) => a.t - b.t);
  const groups: { names: string[]; t: number }[] = [];
  for (const { frame, t } of sorted) {
    const last = groups.at(-1);
    if (last && Math.abs(last.t - t) < SAME) last.names.push(frameDisplayName(frame));
    else groups.push({ names: [frameDisplayName(frame)], t });
  }

  const reached = (group: (typeof groups)[number], first = false) => (
    <>
      {joined(group.names)}
      {group.names.length > 1 && " together"}
      {first && " first"}, at <Time label={timeLabel} value={group.t} />
    </>
  );

  return (
    <p>
      In <i>{observerName}</i>, light from {name} reaches{" "}
      {groups.length === 1 ? (
        reached(groups[0])
      ) : (
        <>
          {reached(groups[0], true)}
          {groups.slice(1).map((group, i) => (
            <Fragment key={i}>, then {reached(group)}</Fragment>
          ))}
        </>
      )}
      .
    </p>
  );
}

/** One frame's account of the event, as a sentence: where and when it happens, and when its object sees it. */
export function FrameSighting({ name, frame, at }: { name: string; frame: Frame; at: SpacetimeEvent }) {
  const { local, seenAt } = sighting(frame, at);
  const who = frameDisplayName(frame);
  const time = readoutLabels(frame.n).time;
  if (Math.abs(local.x) < SAME) {
    return (
      <p>
        {name} happens at {who}, at <Time label={time} value={local.ct} />, so {who} sees it straight away.
      </p>
    );
  }
  return (
    <p>
      {who} says {name} happens {formatLength(Math.abs(local.x))} to its {local.x < 0 ? "left" : "right"}, at{" "}
      <Time label={time} value={local.ct} />, and sees it at <Time label={time} value={seenAt} />, once the light has
      crossed that gap.
    </p>
  );
}
