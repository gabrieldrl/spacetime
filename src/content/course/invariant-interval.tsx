import type { World } from "@/engine";
import { intervalSquared } from "@/lib/lorentz";
import { defineLesson, newWorld, type Verdict } from "@/learn";
import { coordsIn, event, f, frame, showMeasurement } from "../build";
import { addedEvents } from "../checks";

// The spacetime interval: the same in every frame, and what its sign says
// about cause and effect.

const rocket = frame("rocket", 1, 0.6, { x: 0, ct: 0 }, "Rocket");
const A = { x: 0, ct: 0 };
const B = { x: 3, ct: 5 };
const inRocket = { a: coordsIn(rocket, A), b: coordsIn(rocket, B) };
const dxR = inRocket.b.x - inRocket.a.x;
const dctR = inRocket.b.ct - inRocket.a.ct;
const C = { x: 0, ct: 0 };
const D = { x: 4, ct: 2 };

function checkCaused(world: World): Verdict {
  const mine = addedEvents(world, ["c", "d"]);
  if (!mine.length) return { correct: false, message: "Add an event first." };
  const ok = mine.find(({ at }) => at.ct > C.ct && intervalSquared(C, at) > 0 && Math.abs(at.x - C.x) > 3);
  if (ok) return { correct: true, message: "Correct: it’s inside C’s future light cone, so a signal slower than light can reach it." };
  const { at } = mine[mine.length - 1];
  if (at.ct <= C.ct) return { correct: false, message: "Your event is before C. An effect comes after its cause." };
  if (Math.abs(at.x - C.x) <= 3) return { correct: false, message: "C could cause that, but it’s within 3 units of C. Go further out." };
  return {
    correct: false,
    message: `(Δs)² from C is ${f(intervalSquared(C, at))}, so even light from C can’t reach it. Move it later, inside the light rays.`,
  };
}

export const invariantInterval = defineLesson({
  id: "invariant-interval",
  title: "The invariant interval",
  world: { scene: { frames: [rocket], events: [event("a", 1, A, "A"), event("b", 2, B, "B")] } },
  steps: [
    {
      body: (
        <>
          <p>
            Frames disagree on the distance and the time between two events. But they all agree on the spacetime interval:
          </p>
          <p className="equation">(Δs)² = (cΔt)² − Δx²</p>
        </>
      ),
      prompt: "Work out (Δs)² between A and B in S.",
      answer: {
        kind: "number",
        symbol: "(Δs)²",
        quantity: "number",
        value: () => intervalSquared(A, B),
        mistakes: [
          { value: () => (B.ct - A.ct) ** 2 + (B.x - A.x) ** 2, message: "Subtract Δx², don’t add it." },
          { value: () => Math.sqrt(intervalSquared(A, B)), message: "That’s Δs. The question asks for (Δs)²." },
          { value: () => (B.x - A.x) ** 2 - (B.ct - A.ct) ** 2, message: "Other way round: (cΔt)² − Δx²." },
        ],
      },
      hints: [<>cΔt = 5 and Δx = 3.</>],
      solution: [
        {
          text: (
            <>
              (Δ<i>s</i>)² = 5² − 3² = 25 − 9 = {f(intervalSquared(A, B), 0)}.
            </>
          ),
          apply: (act) => showMeasurement(act, { kind: "event", id: "a" }, { kind: "event", id: "b" }),
        },
      ],
    },
    {
      prompt: "The rocket moves at 0.6c. Find Δx′ and cΔt′ between A and B in its frame.",
      answer: {
        kind: "numbers",
        fields: [
          { symbol: "Δx′", quantity: "length", value: () => dxR },
          {
            symbol: "cΔt′",
            quantity: "time",
            value: () => dctR,
            mistakes: [{ value: () => B.ct - A.ct, message: "That’s cΔt in S. Use the Lorentz transformation." }],
          },
        ],
      },
      hints: [<>Transform A and B with γ = 1.25, or select each and read In S′.</>],
      solution: [
        {
          text: (
            <>
              A is at the origin of both frames. B is at <i>x′</i> = 1.25 × (3 − 0.6 × 5) = {f(dxR)} and <i>ct′</i> = 1.25
              × (5 − 0.6 × 3) = {f(dctR)}.
            </>
          ),
        },
      ],
    },
    {
      prompt: "Now work out (Δs)² between A and B in the rocket’s frame.",
      answer: {
        kind: "number",
        symbol: "(Δs′)²",
        quantity: "number",
        value: () => dctR ** 2 - dxR ** 2,
      },
      solution: [
        {
          text: (
            <>
              (Δ<i>s′</i>)² = {f(dctR, 0)}² − {f(dxR, 0)}² = {f(dctR ** 2 - dxR ** 2, 0)}, the same as in S. Here
              Δ<i>x′</i> = 0: the rocket is at both events, so its clock reads the proper time between them, {f(dctR, 0)}.
            </>
          ),
        },
      ],
    },
    {
      world: newWorld({ scene: { events: [event("c", 1, C, "C"), event("d", 2, D, "D")] } }),
      body: (
        <>
          <p>
            The sign of (Δ<i>s</i>)² says whether one event can cause another:
          </p>
          <ul>
            <li>Positive, or timelike: a signal slower than light can get from one to the other.</li>
            <li>Zero, or lightlike: only light can.</li>
            <li>Negative, or spacelike: nothing can.</li>
          </ul>
        </>
      ),
      prompt: "Could event C cause event D?",
      answer: {
        kind: "choice",
        options: [
          {
            label: "No: (Δs)² is negative, so not even light from C reaches D in time",
            correct: true,
            why: "Correct: (Δs)² = 2² − 4² = −12. D is outside C’s light cone.",
          },
          { label: "Yes: D happens after C", why: "Not quite. After isn’t enough: a signal would have to cover 4 units in 2." },
          { label: "Only in some frames", why: "Not quite. (Δs)² is the same in every frame, so every frame agrees: no." },
        ],
      },
      solution: [
        {
          text: <>(Δs)² = 2² − 4² = −12, so the interval is spacelike.</>,
          apply: (act) => showMeasurement(act, { kind: "event", id: "c" }, { kind: "event", id: "d" }),
        },
      ],
    },
    {
      prompt: "Add an event that C could cause, more than 3 units from C in space.",
      answer: { kind: "construct", check: checkCaused },
      hints: [
        <>
          Turn on <b>Light rays</b> to see C’s light cone. Anything C can cause is inside its upper half.
        </>,
        <>
          Try <i>x</i> = 4: it needs <i>ct</i> greater than 4.
        </>,
      ],
      solution: [
        {
          text: <>Any event with ct greater than |x| will do, such as x = 4, ct = 6: (Δs)² = 36 − 16 = 20, timelike.</>,
          apply: (act) => act.select({ kind: "event", id: act.placeEvent({ type: "free", at: { x: 4, ct: 6 } }, { id: "sol-e" }) }),
        },
      ],
    },
  ],
  takeaway: (
    <>
      Every frame works out the same (Δ<i>s</i>)² = (<i>c</i>Δ<i>t</i>)² − Δ<i>x</i>² between two events. Positive means
      one can cause the other; negative means neither can.
    </>
  ),
});
