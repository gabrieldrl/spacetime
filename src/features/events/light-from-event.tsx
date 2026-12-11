import { CoordinateGuides, Halo } from "@/components/diagram/guides";
import { Segment } from "@/components/diagram/segment";
import { useViewport } from "@/components/diagram/viewport-context";
import { FRAME_S, frameColor, frameDisplayName, readoutLabels, type Frame } from "@/engine/model/frame";
import { LIGHT_COLOR } from "@/features/light/light-lines";
import { formatTime } from "@/lib/units";
import type { SpacetimeEvent } from "@/lib/spacetime";
import { lineInView, toScreen } from "@/lib/viewport";
import { sighting } from "./sightings";

/**
 * The light leaving an event: its two rays at 45°, up to the left and up to
 * the right, and a dot where they first reach S's time axis and each frame's
 * object, labelled with the time on that frame's clock: "Hare sees E₁ at
 * ct″ = 3.00". A dotted line runs from each frame's dot across to S's time
 * axis, to read off when that is in S. This is what the inspector's "light
 * from E₁ reaches…" sentence describes.
 */
export function LightFromEvent({ name, at, frames }: { name: string; at: SpacetimeEvent; frames: Frame[] }) {
  const view = useViewport();
  const start = toScreen(view, at);
  const rays = [1, -1].flatMap((x) => {
    const line = lineInView(view, at, { x, ct: 1 }, 0);
    return line?.ahead ? [line.to] : [];
  });

  return (
    <g className="pointer-events-none">
      <g stroke={LIGHT_COLOR} strokeWidth={1.5} strokeDasharray="6 5">
        {rays.map((end, i) => (
          <Segment key={i} from={start} to={end} />
        ))}
      </g>
      {[FRAME_S, ...frames].map((frame) => {
        const { seenEvent, seenAt } = sighting(frame, at);
        const seen = toScreen(view, seenEvent);
        const color = frameColor(frame.n);
        return (
          <g key={frame.id}>
            {/* S's own dot is on its time axis already, and an object at the event shares the event's own guide. */}
            {frame.id !== FRAME_S.id && seenEvent.ct - at.ct > 1e-6 && (
              <CoordinateGuides event={seenEvent} frame={FRAME_S} color={color} labels={readoutLabels(0)} axes="time" />
            )}
            <circle cx={seen.x} cy={seen.y} r={4} fill={LIGHT_COLOR} stroke="var(--background)" strokeWidth={1.5} />
            <g fill={color} className="text-xs font-medium tabular-nums select-none">
              <Halo x={seen.x + 8} y={seen.y + 4}>
                {`${frameDisplayName(frame)} sees ${name} at ${readoutLabels(frame.n).time} = ${formatTime(seenAt)}`}
              </Halo>
            </g>
          </g>
        );
      })}
    </g>
  );
}
