import type { World } from "@/engine";
import { intervalSquared, toFrame } from "@/lib/lorentz";
import { defineLesson, newWorld, type Verdict } from "@/learn";
import { coordsIn, event, f, frame, g, sr } from "../build";
import { addedFrames, eventNear } from "../checks";

// A lamp flashes in the middle of a carriage. The light reaches both ends at
// once for the train, but not for the platform.

const BETA = 0.5;
const train = frame("train", 1, BETA, { x: 0, ct: 0 }, "Carriage");
const back = frame("back", 2, BETA, { x: -3, ct: 0 }, "Back");
const front = frame("front", 3, BETA, { x: 3, ct: 0 }, "Front");
const flash = event("flash", 1, { x: 0, ct: 0 }, "Flash");
// Light heading left, x = −ct, meets x = −3 + βct; heading right, x = ct, meets x = 3 + βct.
const backHit = { x: -3 / (1 + BETA), ct: 3 / (1 + BETA) };
const frontHit = { x: 3 / (1 - BETA), ct: 3 / (1 - BETA) };
const inTrain = { back: coordsIn(train, backHit), front: coordsIn(train, frontHit) };
const GIVEN = ["train", "back", "front"];

const reaches = (target: typeof backHit, end: string) =>
  function check(world: World): Verdict {
    if (eventNear(world, target)) {
      return {
        correct: true,
        message: (
          <>
            Correct: the light reaches the {end} at <i>x</i> = {f(target.x)}, <i>ct</i> = {f(target.ct)}.
          </>
        ),
      };
    }
    return {
      correct: false,
      message: `Not there yet. The event goes where the flash’s light ray crosses ${end === "back" ? "Back’s" : "Front’s"} worldline.`,
    };
  };

function checkNow(world: World): Verdict {
  const line = world.scene.lines.find(
    (l) => l.visible && !l.light && l.frameId === "train" && (l.through === "back-hit" || l.through === "front-hit"),
  );
  if (line?.axis === "space") {
    return { correct: true, message: "Correct: the train’s “now” through one arrival runs through the other too." };
  }
  if (line) return { correct: false, message: "That line is parallel to the train’s ct′ axis. Make it parallel to its x′ axis." };
  return { correct: false, message: "Add a line through Reaches back, parallel to one of the train’s axes." };
}

function checkFrontFirst(world: World): Verdict {
  const mine = addedFrames(world, GIVEN);
  if (!mine.length) return { correct: false, message: "Add a frame first, with Add a frame in the toolbar." };
  const order = mine.map((fr) => sr(() => toFrame(fr, frontHit).ct - toFrame(fr, backHit).ct));
  if (order.some((d) => d < -0.05)) return { correct: true, message: "Correct: in your frame, the light reaches the front first." };
  return {
    correct: false,
    message: (
      <>
        In your frame the light still reaches the back first. It needs to move right faster than the lamp: more than{" "}
        {BETA}
        <i>c</i>.
      </>
    ),
  };
}

export const simultaneity = defineLesson({
  id: "simultaneity",
  title: "The relativity of simultaneity",
  world: { scene: { frames: [train, back, front], events: [flash] } },
  steps: [
    {
      body: (
        <>
          <p>
            A carriage moves right at {BETA}
            <i>c</i>. A lamp in its middle, at Carriage’s origin, flashes at <b>Flash</b>, and light heads to both ends.
          </p>
          <p>The carriage’s back and front are drawn as frames moving with it.</p>
        </>
      ),
      prompt: "Mark the event where the light reaches the back of the carriage.",
      answer: { kind: "construct", check: reaches(backHit, "back") },
      hints: [
        <>
          Add a light line through Flash, heading left. The light reaches the back where it crosses Back’s worldline.
        </>,
      ],
      solution: [
        {
          text: <>The light heading left crosses Back’s worldline there.</>,
          apply: (act) => {
            act.drawLine("flash", { id: "sol-left", light: "left" });
            act.placeEvent({ type: "free", at: backHit }, { id: "sol-back", name: "Reaches back" });
          },
        },
      ],
    },
    {
      prompt: "Now mark the event where the light reaches the front.",
      answer: { kind: "construct", check: reaches(frontHit, "front") },
      hints: [<>Add a light line through Flash, heading right, and find where it meets Front’s worldline.</>],
      solution: [
        {
          text: <>The light heading right catches up with the front there.</>,
          apply: (act) => {
            act.drawLine("flash", { id: "sol-right", light: "right" });
            act.placeEvent({ type: "free", at: frontHit }, { id: "sol-front", name: "Reaches front" });
          },
        },
      ],
    },
    {
      prompt: "In S, which end does the light reach first?",
      answer: {
        kind: "choice",
        options: [
          {
            label: "The back",
            correct: true,
            why: (
              <>
                Correct: at <i>ct</i> = {f(backHit.ct)}, and the front at <i>ct</i> = {f(frontHit.ct)}. The back moves towards
                the light, and the front away from it.
              </>
            ),
          },
          { label: "The front", why: "Not quite. Compare the two events’ ct: the front runs away from its light." },
          { label: "Both at once", why: "Not in S. Light moves at c in S, and the two ends move, so the trips take different times." },
        ],
      },
    },
    {
      world: newWorld({
        scene: {
          frames: [train, back, front],
          events: [flash, event("back-hit", 2, backHit, "Reaches back"), event("front-hit", 3, frontHit, "Reaches front")],
        },
      }),
      body: (
        <>
          <p>
            In the carriage’s frame, light still moves at <i>c</i> both ways, and both ends are 3 from the lamp.
          </p>
        </>
      ),
      prompt: "Find ct′ for each arrival in the carriage’s frame.",
      answer: {
        kind: "numbers",
        fields: [
          {
            symbol: "ct′ back",
            quantity: "time",
            value: () => inTrain.back.ct,
            mistakes: [{ value: () => backHit.ct, message: "That’s ct in S. Use ct′ = γ(ct − βx)." }],
          },
          {
            symbol: "ct′ front",
            quantity: "time",
            value: () => inTrain.front.ct,
            mistakes: [{ value: () => frontHit.ct, message: "That’s ct in S. Use ct′ = γ(ct − βx)." }],
          },
        ],
      },
      hints: [
        <>
          γ = {f(g(BETA), 3)} at {BETA}
          <i>c</i>. Or select each event: the inspector shows where it is in each frame.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              Back: {f(g(BETA), 3)} × ({f(backHit.ct)} − 0.5 × ({f(backHit.x)})) = {f(inTrain.back.ct)}. Front:{" "}
              {f(g(BETA), 3)} × ({f(frontHit.ct)} − 0.5 × {f(frontHit.x)}) = {f(inTrain.front.ct)}. The same: at once.
            </>
          ),
          apply: (act) => act.setObserver("train"),
        },
      ],
    },
    {
      body: (
        <>
          <p>
            Events a frame says happen at the same time lie on a line parallel to that frame’s <i>x′</i> axis: its “now”.
          </p>
        </>
      ),
      prompt: "Draw the carriage’s “now” through Reaches back.",
      answer: { kind: "construct", check: checkNow },
      hints: [<>Add a line through Reaches back, and set it parallel to Carriage’s x′ axis.</>],
      solution: [
        {
          text: <>It runs through Reaches front too: the carriage says the light reaches both ends at once.</>,
          apply: (act) => act.drawLine("back-hit", { id: "sol-now", frameId: "train", axis: "space", name: "Carriage’s now" }),
        },
      ],
    },
    {
      prompt: "Is there a frame in which the light reaches the front first?",
      answer: {
        kind: "choice",
        options: [
          {
            label: "Yes: the events are spacelike, so their order depends on the frame",
            correct: true,
            why: (
              <>
                Correct: (Δ<i>s</i>)² = {f(intervalSquared(backHit, frontHit))}, negative. Neither can cause the other, so
                frames can disagree on which is first.
              </>
            ),
          },
          { label: "No: S says the back is first", why: "Not quite. S’s order isn’t special. The carriage already disagrees with it." },
          {
            label: "No: light always reaches the back first",
            why: "Not quite. Work out (Δs)² between the arrivals: when it’s negative, the order depends on the frame.",
          },
        ],
      },
    },
    {
      prompt: "Add a frame in which the light reaches the front first.",
      answer: { kind: "construct", check: checkFrontFirst },
      hints: [
        <>
          The carriage’s “now” is tilted at {BETA}
          <i>c</i>. A frame moving right faster tilts its “now” further.
        </>,
        <>
          Add a frame, set its velocity to 0.8<i>c</i>, and set <b>Time in</b> to it.
        </>,
      ],
      solution: [
        {
          text: <>A frame at 0.8c will do: in it, the light reaches the front before the back.</>,
          apply: (act) => {
            act.placeFrame({ x: 0, ct: 0 }, "sol-fast");
            act.updateFrame("sol-fast", { beta: 0.8, name: "Fast rocket" });
            act.setObserver("sol-fast");
          },
        },
      ],
    },
  ],
  takeaway: (
    <>
      Events at the same time in one frame happen at different times in another. A frame’s “now” is parallel to its{" "}
      <i>x′</i> axis, and for spacelike events, even their order depends on the frame.
    </>
  ),
});
