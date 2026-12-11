import { Axes } from "@/components/diagram/axes";
import { AxisAngles } from "@/components/diagram/axis-angles";
import { CoordinateGuides } from "@/components/diagram/guides";
import { Marker } from "@/components/diagram/marker";
import type { ItemRef } from "@/lib/items";
import { originWorldline, worldlineAt, type Inertial } from "@/lib/lorentz";
import { axisLabels, frameColor, frameDisplayName, type Frame } from "@/engine/model/frame";

/** A frame's axes on the diagram, in its own colour and with its own primes. */
export function FrameAxes({
  frame,
  opacity,
  selected,
  showOrigin = true,
  ticks = "none",
  onSelect,
}: {
  frame: Frame;
  opacity?: number;
  selected?: boolean;
  showOrigin?: boolean;
  ticks?: "none" | "marks" | "numbers";
  onSelect?: () => void;
}) {
  return (
    <Axes
      origin={frame.origin}
      beta={frame.beta}
      color={frameColor(frame.n)}
      labels={axisLabels(frame.n)}
      opacity={opacity}
      selected={selected}
      showOrigin={showOrigin}
      ticks={ticks}
      onSelect={onSelect}
    />
  );
}

/**
 * A frame's object: a dot, with the frame's name, where the object at rest at
 * its origin is at time `tau` in the `observer` frame. As time plays it rides
 * up the frame's time axis. When selected, dotted lines run from it to the
 * observer's axes, with its coordinates written on them.
 */
export function FrameObject({
  frame,
  observer,
  observerLabels,
  tau,
  selected = false,
  onSelect,
}: {
  frame: Frame;
  observer: Inertial;
  observerLabels: { time: string; space: string };
  tau: number;
  selected?: boolean;
  onSelect?: () => void;
}) {
  const color = frameColor(frame.n);
  const now = worldlineAt(observer, originWorldline(frame), tau);
  return (
    <>
      {selected && <CoordinateGuides event={now} frame={observer} color={color} labels={observerLabels} />}
      <Marker at={now} color={color} label={frameDisplayName(frame)} selected={selected} onSelect={onSelect} />
    </>
  );
}

/**
 * Every visible frame's axes (with unit ticks when `showUnits` is on, and
 * their numbers on the selected frame), the angle θ the selected frame's axes
 * tilt by, and each frame's object where it is now. Axes are drawn
 * first, so no frame's axes cover another's object. Without `onPick`,
 * neither can be clicked.
 */
export function FramesLayer({
  frames,
  observer,
  observerLabels,
  tau,
  showUnits,
  isSelected,
  onPick,
}: {
  frames: Frame[];
  showUnits: boolean;
  observer: Inertial;
  observerLabels: { time: string; space: string };
  tau: number;
  isSelected: (item: ItemRef) => boolean;
  onPick?: (item: ItemRef) => void;
}) {
  const visible = frames
    .filter((frame) => frame.visible)
    .map((frame) => {
      const item: ItemRef = { kind: "frame", id: frame.id };
      return { frame, selected: isSelected(item), onSelect: onPick && (() => onPick(item)) };
    });

  return (
    <>
      {visible.map(({ frame, selected, onSelect }) => (
        <FrameAxes
          key={frame.id}
          frame={frame}
          selected={selected}
          showOrigin={false}
          ticks={showUnits ? (selected ? "numbers" : "marks") : "none"}
          onSelect={onSelect}
        />
      ))}
      {visible
        .filter(({ selected }) => selected)
        .map(({ frame }) => (
          <AxisAngles key={frame.id} origin={frame.origin} beta={frame.beta} color={frameColor(frame.n)} />
        ))}
      {visible.map(({ frame, selected, onSelect }) => (
        <FrameObject
          key={frame.id}
          frame={frame}
          observer={observer}
          observerLabels={observerLabels}
          tau={tau}
          selected={selected}
          onSelect={onSelect}
        />
      ))}
    </>
  );
}
