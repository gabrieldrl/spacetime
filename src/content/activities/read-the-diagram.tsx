import type { World } from "@/engine";
import { defineProblem, type Verdict } from "@/learn";
import { coordsIn, event, f, frame, g, showMeasurement } from "../build";

// Read a rocket's speed off its worldline, then the order and time between
// two events in its frame, and draw its "now".

const rocket = frame("rocket", 1, 0.6, { x: 0, ct: 0 }, "Rocket");
const K = { x: 3, ct: 5 };
const A = { x: -2, ct: 4 };
const B = { x: 4, ct: 4 };
const gapInRocket = coordsIn(rocket, A).ct - coordsIn(rocket, B).ct;

function checkNow(world: World): Verdict {
  const mine = world.scene.lines.filter((l) => l.visible && !l.light && l.through === "b" && l.frameId === "rocket");
  if (mine.some((l) => l.axis === "space")) {
    return { correct: true, message: "Correct: everything on that line happens at the same time as B for the rocket." };
  }
  if (mine.length) return { correct: false, message: "That line is parallel to the rocket’s ct′ axis. Make it parallel to its x′ axis." };
  return { correct: false, message: "Add a line through B, then set it parallel to one of the rocket’s axes." };
}

export const readTheDiagram = defineProblem({
  id: "read-the-diagram",
  title: "Read the diagram",
  intro: (
    <>
      <p>
        The diagram shows frame S and a rocket’s frame. The rocket’s worldline passes through event <b>K</b>.
      </p>
      <p>
        Events <b>A</b> and <b>B</b> happen at the same time in S.
      </p>
    </>
  ),
  steps: [
    {
      label: "(a)",
      marks: 1,
      prompt: "Use the diagram to find the rocket’s speed.",
      answer: {
        kind: "number",
        symbol: "v",
        quantity: "speed",
        value: () => K.x / K.ct,
        mistakes: [{ value: () => K.ct / K.x, message: "That’s cΔt/Δx. Speed is Δx/cΔt." }],
      },
      hints: [<>Select K to read its coordinates. The rocket gets from the origin to K.</>],
      solution: [{ text: <>K is at x = 3, ct = 5, so v/c = 3/5 = 0.60.</>, apply: (act) => act.select({ kind: "event", id: "k" }) }],
    },
    {
      label: "(b)",
      marks: 1,
      prompt: "In the rocket’s frame, which happens first, A or B?",
      answer: {
        kind: "choice",
        options: [
          {
            label: "B",
            correct: true,
            why: "Correct: B is ahead in the direction the rocket moves, so it happens first in the rocket’s frame.",
          },
          { label: "A", why: "Not quite. Draw the rocket’s “now” through B: A is above it, so later." },
          { label: "Both at once", why: "Only in S. The rocket’s “now” is tilted, so it can’t pass through both." },
        ],
      },
    },
    {
      label: "(c)",
      marks: 1,
      prompt: "Draw the rocket’s line of “now” through B.",
      answer: { kind: "construct", check: checkNow },
      solution: [
        {
          text: <>A line through B, parallel to the rocket’s x′ axis. A lies above it.</>,
          apply: (act) => act.drawLine("b", { id: "sol-now", frameId: "rocket", axis: "space", name: "Rocket’s now at B" }),
        },
      ],
    },
    {
      label: "(d)",
      marks: 2,
      prompt: "Calculate the time between A and B in the rocket’s frame.",
      answer: {
        kind: "number",
        symbol: "cΔt′",
        quantity: "time",
        value: () => gapInRocket,
        mistakes: [
          { value: () => 0.6 * (B.x - A.x), message: "Nearly: you’ve left out γ." },
          { value: () => (0.6 * (B.x - A.x)) / g(0.6), message: "You’ve divided by γ. Multiply: Δct′ = γ(cΔt − (v/c)Δx)." },
        ],
      },
      hints: [<>cΔt = 0 and Δx = 6 between them in S, and γ = 1.25.</>],
      solution: [
        {
          text: (
            <>
              <i>c</i>Δ<i>t′</i> = γ(<i>c</i>Δ<i>t</i> − (<i>v</i>/<i>c</i>)Δ<i>x</i>) = 1.25 × (0 − 0.6 × 6), so A is{" "}
              {f(gapInRocket)} after B.
            </>
          ),
          apply: (act) => {
            act.setObserver("rocket");
            showMeasurement(act, { kind: "event", id: "b" }, { kind: "event", id: "a" });
          },
        },
      ],
    },
  ],
  takeaway: (
    <>
      A worldline’s slope gives its speed, Δ<i>x</i>/<i>c</i>Δ<i>t</i>. Events at once in S are ordered in a moving frame:
      the one ahead, in the direction it moves, comes first.
    </>
  ),
  world: { scene: { frames: [rocket], events: [event("k", 1, K, "K"), event("a", 2, A, "A"), event("b", 3, B, "B")] } },
});
