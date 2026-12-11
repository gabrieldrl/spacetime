import type { World } from "@/engine";
import { toFrame } from "@/lib/lorentz";
import { defineLesson, newWorld, type Verdict } from "@/learn";
import { f, frame, g, showMeasurement, sr } from "../build";
import { addedEvents, CLOSE } from "../checks";

// Proper length, then length contraction: an object is longest in its own
// frame, and shorter by γ in any frame it moves through.

const train = frame("train", 1, 0.6, { x: 0, ct: 0 }, "Train");
const back = frame("back", 2, 0, { x: -4, ct: 0 }, "Platform back");
const front = frame("front", 3, 0, { x: 4, ct: 0 }, "Platform front");
const platform = front.origin.x - back.origin.x;

const SHIP = 0.8;
const shipGamma = g(SHIP);
const SHIP_IN_S = 6;
const tail = frame("tail", 1, SHIP, { x: 0, ct: 0 }, "Tail");
const nose = frame("nose", 2, SHIP, { x: SHIP_IN_S, ct: 0 }, "Nose");
// For two events at the same time in S, Δx = 6 apart: Δct′ = −γβΔx.
const noseEarlier = shipGamma * SHIP * SHIP_IN_S;

function checkEnds(world: World): Verdict {
  const mine = addedEvents(world);
  const on = (end: typeof tail) => mine.filter(({ at }) => Math.abs(sr(() => toFrame(end, at)).x) <= CLOSE);
  const atTail = on(tail);
  const atNose = on(nose);
  if (!atTail.length || !atNose.length) {
    return {
      correct: false,
      message: mine.length
        ? `You need an event on ${atTail.length ? "Nose’s" : "Tail’s"} worldline too.`
        : "Add an event on Tail’s worldline and one on Nose’s.",
    };
  }
  const pair = atTail.flatMap((t) => atNose.map((n) => ({ t, n }))).find(({ t, n }) => Math.abs(t.at.ct - n.at.ct) <= CLOSE);
  if (pair) {
    return {
      correct: true,
      message: (
        <>
          Correct: both at <i>ct</i> = {f(pair.t.at.ct)} in S, {f(pair.n.at.x - pair.t.at.x)} apart.
        </>
      ),
    };
  }
  return {
    correct: false,
    message: (
      <>
        You’ve an event on each end, but S says they happen at different times. Give them the same <i>ct</i>.
      </>
    ),
  };
}

export const lengthContraction = defineLesson({
  id: "length-contraction",
  title: "Proper length and length contraction",
  world: { scene: { frames: [train, back, front] } },
  steps: [
    {
      body: (
        <>
          <p>
            A platform is at rest in S, from <i>x</i> = −4 to <i>x</i> = 4. A train passes at 0.6<i>c</i>.
          </p>
          <p>
            The proper length of an object, <i>L</i>₀, is its length in the frame where it’s at rest.
          </p>
        </>
      ),
      prompt: "What’s the platform’s proper length?",
      answer: {
        kind: "number",
        symbol: "L₀",
        quantity: "length",
        value: () => platform,
        mistakes: [{ value: () => platform / g(train.beta), message: "That’s its length for the train. It’s at rest in S." }],
      },
      solution: [
        {
          text: <>The platform is at rest in S, so its proper length is its length in S: 4 − (−4) = 8.</>,
          apply: (act) => showMeasurement(act, { kind: "frame", id: "back" }, { kind: "frame", id: "front" }),
        },
      ],
    },
    {
      body: (
        <>
          <p>In any frame an object moves through, it’s shorter along the way it moves:</p>
          <p className="equation">L = L₀ / γ</p>
        </>
      ),
      prompt: "How long is the platform in the train’s frame?",
      answer: {
        kind: "number",
        symbol: "L",
        quantity: "length",
        value: () => platform / g(train.beta),
        mistakes: [
          { value: () => platform, message: "That’s its proper length, in S. The platform moves in the train’s frame." },
          { value: () => platform * g(train.beta), message: "You’ve multiplied by γ. A moving object is shorter, so divide." },
        ],
      },
      hints: [
        <>
          γ = {f(g(train.beta), 3)} at 0.6<i>c</i>. Or set <b>Time in</b> to the train and measure the platform.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              <i>L</i> = 8 / {f(g(train.beta), 3)} = {f(platform / g(train.beta))}. With time in the train’s frame, the
              measurement between the platform’s ends shows the same.
            </>
          ),
          apply: (act) => {
            act.setObserver("train");
            showMeasurement(act, { kind: "frame", id: "back" }, { kind: "frame", id: "front" });
          },
        },
      ],
    },
    {
      world: newWorld({ scene: { frames: [tail, nose] } }),
      body: (
        <>
          <p>
            Now a ship moves at 0.8<i>c</i> in S. Its tail and nose are drawn as two frames moving together, <b>Tail</b> and{" "}
            <b>Nose</b>.
          </p>
          <p>To measure a moving object, a frame marks both ends at the same moment in its own time.</p>
        </>
      ),
      prompt: "Add an event on Tail’s worldline and one on Nose’s that S says happen at the same time.",
      answer: { kind: "construct", check: checkEnds },
      hints: [
        <>
          Events at the same time in S lie on a line parallel to the <i>x</i> axis.
        </>,
        <>
          Tail’s worldline is <i>x</i> = 0.8<i>ct</i>, and Nose’s is <i>x</i> = 6 + 0.8<i>ct</i>. Try <i>ct</i> = 4.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              At <i>ct</i> = 4, the tail is at <i>x</i> = 3.2 and the nose at <i>x</i> = 9.2.
            </>
          ),
          apply: (act) => {
            act.placeEvent({ type: "free", at: { x: 3.2, ct: 4 } }, { id: "sol-tail", name: "Tail now" });
            act.placeEvent({ type: "free", at: { x: 9.2, ct: 4 } }, { id: "sol-nose", name: "Nose now" });
            showMeasurement(act, { kind: "event", id: "sol-tail" }, { kind: "event", id: "sol-nose" });
          },
        },
      ],
    },
    {
      prompt: "How long is the ship in S?",
      answer: {
        kind: "number",
        symbol: "L",
        quantity: "length",
        value: () => SHIP_IN_S,
      },
      solution: [{ text: <>The two events are 6 apart in S, at the same time, so the ship is 6 long in S.</> }],
    },
    {
      prompt: "How long is the ship in its own frame?",
      answer: {
        kind: "number",
        symbol: "L₀",
        quantity: "length",
        value: () => SHIP_IN_S * shipGamma,
        mistakes: [
          { value: () => SHIP_IN_S / shipGamma, message: "You’ve divided by γ. The ship is longest in its own frame." },
          { value: () => SHIP_IN_S, message: "That’s its length in S, where it’s moving." },
        ],
      },
      hints: [
        <>
          <i>L</i>₀ = γ<i>L</i>, and γ = {f(shipGamma, 3)} at 0.8<i>c</i>. Or set <b>Time in</b> to Tail and measure
          between the two frames.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              <i>L</i>₀ = γ<i>L</i> = {f(shipGamma, 3)} × 6 = {f(SHIP_IN_S * shipGamma)}.
            </>
          ),
          apply: (act) => {
            act.setObserver("tail");
            showMeasurement(act, { kind: "frame", id: "tail" }, { kind: "frame", id: "nose" });
          },
        },
      ],
    },
    {
      prompt: "In the ship’s frame, do your two events happen at the same time?",
      answer: {
        kind: "choice",
        options: [
          {
            label: "No: the one at the nose happens first",
            correct: true,
            why: (
              <>
                Correct: {f(noseEarlier)} earlier in the ship’s frame. S marks the ends at moments the ship says are apart, so
                the two frames measure different lengths.
              </>
            ),
          },
          { label: "No: the one at the tail happens first", why: "Not quite. Draw the ship’s “now” through the tail event: the nose event is below it." },
          { label: "Yes: S says they do", why: "Not quite. Events at the same time in S aren’t at the same time in a frame moving through S." },
        ],
      },
    },
  ],
  takeaway: (
    <>
      The proper length <i>L</i>₀ is measured in the object’s own frame, and it’s the longest. A frame it moves through
      measures <i>L</i> = <i>L</i>₀/γ, because it marks the two ends at moments the object says are apart.
    </>
  ),
});
