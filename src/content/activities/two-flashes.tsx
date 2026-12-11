import type { World } from "@/engine";
import { intervalSquared, toFrame } from "@/lib/lorentz";
import { defineProblem, type Verdict } from "@/learn";
import { event, f, showMeasurement, sr } from "../build";
import { addedFrames } from "../checks";

// Two flashes, spacelike apart: no cause and effect, and a frame where they
// happen at once, in which their distance apart is √−(Δs)².

const A = { x: 0, ct: 0 };
const B = { x: 6, ct: 2 };
const s2 = intervalSquared(A, B);
// Δct′ = γ(Δct − βΔx) = 0.
const together = (B.ct - A.ct) / (B.x - A.x);

function checkTogether(world: World): Verdict {
  const mine = addedFrames(world);
  if (!mine.length) return { correct: false, message: "Add a frame first, with Add a frame in the toolbar." };
  const gaps = mine.map((fr) => sr(() => toFrame(fr, B).ct - toFrame(fr, A).ct));
  if (gaps.some((gap) => Math.abs(gap) <= 0.05)) return { correct: true, message: "Correct: in your frame, the flashes happen at once." };
  return {
    correct: false,
    message: (
      <>
        In your frame, B happens {f(Math.abs(gaps[gaps.length - 1]))} {gaps[gaps.length - 1] > 0 ? "after" : "before"} A. Set
        its velocity to your answer to (c).
      </>
    ),
  };
}

export const twoFlashes = defineProblem({
  id: "two-flashes",
  title: "Two flashes",
  intro: (
    <>
      <p>Two lamps flash. In frame S:</p>
      <ul>
        <li>
          <b>A</b> flashes at <i>x</i> = 0, <i>ct</i> = 0
        </li>
        <li>
          <b>B</b> flashes at <i>x</i> = 6 ls, <i>ct</i> = 2 ls
        </li>
      </ul>
    </>
  ),
  steps: [
    {
      label: "(a)",
      marks: 1,
      prompt: "Calculate the spacetime interval (Δs)² between A and B, in ls².",
      answer: {
        kind: "number",
        symbol: "(Δs)²",
        quantity: "number",
        value: () => s2,
        mistakes: [
          { value: () => -s2, message: "Other way round: (Δs)² = (cΔt)² − Δx²." },
          { value: () => (B.ct - A.ct) ** 2 + (B.x - A.x) ** 2, message: "Subtract Δx², don’t add it." },
        ],
      },
      solution: [
        {
          text: <>(Δs)² = 2² − 6² = {f(s2, 0)} ls².</>,
          apply: (act) => showMeasurement(act, { kind: "event", id: "a" }, { kind: "event", id: "b" }),
        },
      ],
    },
    {
      label: "(b)",
      marks: 1,
      prompt: "Could flash A have caused flash B?",
      answer: {
        kind: "choice",
        options: [
          {
            label: "No: the interval is spacelike",
            correct: true,
            why: "Correct: (Δs)² < 0, so not even light from A reaches B’s place in time.",
          },
          { label: "Yes: B happens after A", why: "Not quite. A signal would have to cover 6 ls in 2 s, faster than light." },
          { label: "It depends on the frame", why: "Not quite. (Δs)² is the same in every frame, so every frame agrees: no." },
        ],
      },
    },
    {
      label: "(c)",
      marks: 2,
      prompt: "Determine the speed of a frame, moving along x, in which A and B happen at the same time.",
      answer: {
        kind: "number",
        symbol: "v",
        quantity: "speed",
        value: () => together,
        mistakes: [{ value: () => 1 / together, message: "That’s faster than light. Set Δct′ = γ(cΔt − (v/c)Δx) to zero." }],
      },
      hints: [
        <>
          Δ<i>ct′</i> = γ(<i>c</i>Δ<i>t</i> − (<i>v</i>/<i>c</i>)Δ<i>x</i>). Set it to zero.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              0 = 2 − (<i>v</i>/<i>c</i>) × 6, so <i>v</i> = {f(together, 3)}
              <i>c</i>.
            </>
          ),
        },
      ],
    },
    {
      label: "(d)",
      marks: 1,
      prompt: "Add that frame to the diagram, and check the flashes happen at once in it.",
      answer: { kind: "construct", check: checkTogether },
      hints: [
        <>
          Add a frame and set its velocity. Then draw a line through A parallel to its <i>x′</i> axis: it should pass
          through B.
        </>,
      ],
      solution: [
        {
          text: <>A frame at {f(together, 3)}c: its x′ axis runs from A straight through B.</>,
          apply: (act) => {
            act.placeFrame({ x: 0, ct: 0 }, "sol-frame");
            act.updateFrame("sol-frame", { beta: together, name: "Together" });
            act.setObserver("sol-frame");
          },
        },
      ],
    },
    {
      label: "(e)",
      marks: 2,
      prompt: "Calculate the distance between A and B in that frame.",
      answer: {
        kind: "number",
        symbol: "Δx′",
        quantity: "length",
        value: () => Math.sqrt(-s2),
        mistakes: [
          { value: () => B.x - A.x, message: "That’s Δx in S. Use the interval: it’s the same in every frame." },
          { value: () => -s2, message: "That’s Δx′². Take the square root." },
        ],
      },
      hints: [
        <>
          In that frame Δ<i>ct′</i> = 0, so (Δ<i>s</i>)² = −Δ<i>x′</i>².
        </>,
      ],
      solution: [
        {
          text: (
            <>
              (Δ<i>s</i>)² = 0 − Δ<i>x′</i>², so Δ<i>x′</i> = √{f(-s2, 0)} = {f(Math.sqrt(-s2))} ls. That’s the proper
              distance between them: the shortest any frame measures.
            </>
          ),
        },
      ],
    },
  ],
  takeaway: (
    <>
      Spacelike events can’t cause each other, and there’s a frame in which they happen at once. In it, their distance
      apart is √−(Δ<i>s</i>)².
    </>
  ),
  world: { scene: { events: [event("a", 1, A, "A"), event("b", 2, B, "B")] }, settings: { units: "ls" } },
});
