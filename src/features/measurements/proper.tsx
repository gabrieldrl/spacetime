import type { ReactNode } from "react";
import { Why } from "@/features/learn/why";
import { Field, FieldValue } from "@/components/ui/field";
import type { Frame } from "@/engine/model/frame";
import { formatNumber } from "@/lib/format";
import { formatLength, formatTime, timeDeltaSymbol } from "@/lib/units";
import { originWorldline, toFrame, velocityIn, type Inertial } from "@/lib/lorentz";
import { gammaOf } from "@/lib/relativity";
import type { SpacetimeEvent } from "@/lib/spacetime";

/** Closer than this counts as the same place, time or speed. */
const SAME = 1e-6;

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="space-y-2 border-t border-black/10 pt-3 dark:border-white/10">
    <div className="font-medium text-neutral-900 dark:text-white">{title}</div>
    {children}
  </div>
);

/**
 * Proper time between two events: what a clock present at both reads,
 * √(Δs)². It names a frame in the scene that has both at the same place, if
 * there is one, and shows time dilation: the frame time is kept in measures
 * γ times as long, with γ for the speed of such a clock in that frame.
 */
export function ProperTime({
  from,
  to,
  observer,
  observerName,
  dctName,
  frames,
}: {
  from: SpacetimeEvent;
  to: SpacetimeEvent;
  observer: Inertial;
  observerName: string;
  /** What the time between is called in the observer's frame: cΔt′. */
  dctName: string;
  /** Every frame, S included, to find one with both events at the same place. */
  frames: { id: string; name: string; frame: Inertial }[];
}) {
  const a = toFrame(observer, from);
  const b = toFrame(observer, to);
  const dct = Math.abs(b.ct - a.ct);
  const s2 = dct * dct - (b.x - a.x) ** 2;

  if (Math.abs(s2) < SAME) {
    return (
      <Section title="Proper time">
        <p className="text-muted">
          Light links these events, so no clock can be at both: there&rsquo;s no proper time between them.
        </p>
      </Section>
    );
  }
  if (s2 < 0) return null;

  const tau = Math.sqrt(s2);
  // How fast a clock at both events moves in the observer's frame, and its γ there.
  const speed = Math.abs((b.x - a.x) / (b.ct - a.ct));
  const gamma = gammaOf(speed);
  const home = frames.find(({ frame }) => Math.abs(toFrame(frame, to).x - toFrame(frame, from).x) < SAME);

  return (
    <Section title="Proper time">
      <Why concept="properTime">
        {(why) => (
          <Field
            label={
              <>
                <span className="italic">{timeDeltaSymbol("₀")}</span>
                {why}
              </>
            }
            hint="√((Δs)²), read by a clock at both events"
          >
            <FieldValue>{formatTime(tau)}</FieldValue>
          </Field>
        )}
      </Why>
      <p className="text-muted">
        {speed < SAME ? (
          <>
            In <i>{observerName}</i> both happen at the same place, so <i>{dctName}</i> is the proper time.
          </>
        ) : (
          <>
            {home ? (
              <>
                A clock at rest in <i>{home.name}</i> is at both events, so it reads the proper time.{" "}
              </>
            ) : (
              <>A clock moving at {formatNumber(speed)}c could be at both events, and would read the proper time. </>
            )}
            In <i>{observerName}</i> that clock moves at {formatNumber(speed)}c, so <i>{dctName}</i> = γ
            <i>{timeDeltaSymbol("₀")}</i> = {formatNumber(gamma, 3)} × {formatTime(tau)} = {formatTime(dct)}: time
            dilation.
          </>
        )}
      </p>
    </Section>
  );
}

/**
 * Proper length between two frames' objects at rest relative to each other,
 * such as the front and back of a rocket: their distance apart in their own
 * frame. The frame time is kept in measures it 1/γ as long, at its "now",
 * with γ for their speed in that frame.
 */
export function ProperLength({
  ends,
  observer,
  observerName,
  dxName,
  dx,
}: {
  ends: [Frame, Frame];
  observer: Inertial;
  observerName: string;
  /** What the distance is called in the observer's frame: Δx′. */
  dxName: string;
  /** The distance between them in the observer's frame, at its "now". */
  dx: number;
}) {
  const [a, b] = ends;
  if (Math.abs(a.beta - b.beta) > SAME) return null;

  // In S they're |x0a − x0b| apart, which is L₀/γ for their speed in S.
  const properLength = gammaOf(a.beta) * Math.abs(originWorldline(a).x0 - originWorldline(b).x0);
  const speed = Math.abs(velocityIn(observer, a.beta));
  const gamma = gammaOf(speed);

  return (
    <Section title="Proper length">
      <Why concept="properLength">
        {(why) => (
          <Field
            label={
              <>
                <span className="italic">L₀</span>
                {why}
              </>
            }
            hint="Their distance apart in their own frame"
          >
            <FieldValue>{formatLength(properLength)}</FieldValue>
          </Field>
        )}
      </Why>
      <p className="text-muted">
        {speed < SAME ? (
          <>
            They&rsquo;re at rest in <i>{observerName}</i>, so <i>{dxName}</i> is the proper length.
          </>
        ) : (
          <>
            In <i>{observerName}</i> they move at {formatNumber(speed)}c, so <i>{dxName}</i> = <i>L</i>₀/γ ={" "}
            {formatLength(properLength)} / {formatNumber(gamma, 3)} = {formatLength(dx)}: length contraction.
          </>
        )}
      </p>
    </Section>
  );
}
