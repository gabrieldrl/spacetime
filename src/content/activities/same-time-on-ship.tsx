import { eventAt, type World } from "@/engine";
import { eventDisplayName } from "@/engine/model/event";
import { toFrame } from "@/lib/lorentz";
import { defineProblem, type Verdict } from "@/learn";
import { ctIn, event, f, frame, g, sr } from "../build";

// Mark the event on a ship’s worldline that the ship says happens at the same time as A.

const ship = frame("ship", 1, 0.5, { x: 0, ct: 0 }, "Ship");
const aAt = { x: 2, ct: 6 };
const a = event("a", 1, aAt, "A");
// On the ship’s worldline (β·s, s), ct′ = γ(s − β²s); set it equal to A’s.
const shipNowAtA = (() => {
  const s = ctIn(ship, aAt) / (g(ship.beta) * (1 - ship.beta ** 2));
  return { x: ship.beta * s, ct: s };
})();
const SAME = 0.05;

function checkSameTime(world: World): Verdict {
  return sr(() => {
    const target = toFrame(ship, aAt).ct;
    const mine = world.scene.events.filter((e) => e.id !== "a" && e.visible);
    const onShip = mine.flatMap((e) => {
      const at = eventAt(world.scene, e);
      return at && Math.abs(toFrame(ship, at).x) < SAME ? [{ e, ct: toFrame(ship, at).ct }] : [];
    });
    const right = onShip.find((o) => Math.abs(o.ct - target) < SAME);
    if (right) {
      return {
        correct: true,
        message: (
          <>
            Correct: the ship says {eventDisplayName(right.e)} and A both happen at <i>ct′</i> = {f(target)}.
          </>
        ),
      };
    }
    if (onShip.length) {
      return {
        correct: false,
        message: (
          <>
            Your event is on the ship’s worldline, but the ship says it happens at <i>ct′</i> = {f(onShip[0].ct)}, and A at{" "}
            <i>ct′</i> = {f(target)}.
          </>
        ),
      };
    }
    return {
      correct: false,
      message: mine.length
        ? "None of your events is on the ship’s worldline, its ct′ axis, yet."
        : "Add an event first, on the ship’s worldline (its ct′ axis).",
    };
  });
}

export const sameTimeOnShip = defineProblem({
  id: "same-time-on-ship",
  title: "Meanwhile, on the ship",
  intro: (
    <>
      <p>
        A ship passes the origin heading right at 0.5<i>c</i>.
      </p>
      <p>
        Event <b>A</b> happens in S at <i>x</i> = 2, <i>ct</i> = 6.
      </p>
    </>
  ),
  steps: [
    {
      marks: 2,
      prompt: "On the ship’s worldline, mark the event the ship says happens at the same time as A.",
      answer: { kind: "construct", check: checkSameTime },
      hints: [
        <>
          The ship’s “now” through A is a line through A parallel to the ship’s <i>x′</i> axis.
        </>,
        <>
          Use <b>Add a line through an event</b> on A, and set it parallel to the ship’s <i>x′</i> axis in the inspector. Then
          use <b>Add an event</b> where that line crosses the ship’s <i>ct′</i> axis.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              Draw a line through A parallel to the ship’s <i>x′</i> axis. The ship says everything on it happens at the same
              time as A.
            </>
          ),
          apply: (act) => act.drawLine("a", { id: "sol-now", frameId: "ship", axis: "space", name: "Ship’s now at A" }),
        },
        {
          text: (
            <>
              Mark where it crosses the ship’s worldline, its <i>ct′</i> axis. That’s at <i>x</i> = {f(shipNowAtA.x)},{" "}
              <i>ct</i> = {f(shipNowAtA.ct)} in S.
            </>
          ),
          apply: (act) => {
            act.placeEvent(
              { type: "intersection", a: { kind: "line", id: "sol-now" }, b: { kind: "axis", frameId: "ship", axis: "time" } },
              { id: "sol-b", name: "B" },
            );
            act.select({ kind: "event", id: "sol-b" });
          },
        },
        {
          text: (
            <>
              Check: γ = {f(g(0.5), 3)}, so A is at <i>ct′</i> = {f(g(0.5), 3)} × (6 − 0.5 × 2) = {f(ctIn(ship, aAt))}, and
              so is the new event. In S it’s {f(shipNowAtA.ct - aAt.ct)} later than A.
            </>
          ),
        },
      ],
    },
  ],
  takeaway: (
    <>
      To find what a frame calls “the same time”, draw a line parallel to its <i>x</i> axis. For a moving frame, that
      line is tilted, so it reaches a different moment from S’s.
    </>
  ),
  world: { scene: { frames: [ship], events: [a] } },
});

