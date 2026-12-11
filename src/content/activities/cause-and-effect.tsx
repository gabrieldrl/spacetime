import { intervalSquared } from "@/lib/lorentz";
import { defineProblem } from "@/learn";
import { event, f, showMeasurement } from "../build";

// Which events could P cause? The interval's sign decides, in every frame.

const P = { x: 0, ct: 0 };
const Q = { x: 2, ct: 5 };
const R = { x: 6, ct: 3 };
const pq = intervalSquared(P, Q);
const pr = intervalSquared(P, R);
const signal = (Q.x - P.x) / (Q.ct - P.ct);
const together = (R.ct - P.ct) / (R.x - P.x);

export const causeAndEffect = defineProblem({
  id: "cause-and-effect",
  title: "Cause and effect",
  intro: (
    <>
      <p>Three events happen in frame S:</p>
      <ul>
        <li>
          <b>P</b> at <i>x</i> = 0, <i>ct</i> = 0
        </li>
        <li>
          <b>Q</b> at <i>x</i> = 2, <i>ct</i> = 5
        </li>
        <li>
          <b>R</b> at <i>x</i> = 6, <i>ct</i> = 3
        </li>
      </ul>
    </>
  ),
  steps: [
    {
      label: "(a)",
      marks: 1,
      prompt: "Calculate (Δs)² between P and Q.",
      answer: {
        kind: "number",
        symbol: "(Δs)²",
        quantity: "number",
        value: () => pq,
        mistakes: [{ value: () => -pq, message: "Other way round: (Δs)² = (cΔt)² − Δx²." }],
      },
      solution: [
        {
          text: <>(Δs)² = 5² − 2² = {f(pq, 0)}.</>,
          apply: (act) => showMeasurement(act, { kind: "event", id: "p" }, { kind: "event", id: "q" }),
        },
      ],
    },
    {
      label: "(b)",
      marks: 1,
      prompt: "Calculate (Δs)² between P and R.",
      answer: {
        kind: "number",
        symbol: "(Δs)²",
        quantity: "number",
        value: () => pr,
        mistakes: [{ value: () => -pr, message: "Other way round: (Δs)² = (cΔt)² − Δx²." }],
      },
      solution: [
        {
          text: <>(Δs)² = 3² − 6² = {f(pr, 0)}.</>,
          apply: (act) => showMeasurement(act, { kind: "event", id: "p" }, { kind: "event", id: "r" }),
        },
      ],
    },
    {
      label: "(c)",
      marks: 1,
      prompt: "Which of Q and R could P have caused?",
      answer: {
        kind: "choice",
        options: [
          { label: "Q only", correct: true, why: "Correct: P to Q is timelike, and P to R spacelike." },
          { label: "R only", why: "Not quite. R is 6 away but only 3 later: a signal would need to beat light." },
          { label: "Both", why: "Not quite. Check the sign of (Δs)² for each pair." },
          { label: "Neither", why: "Not quite. A signal at less than c gets from P to Q in time." },
        ],
      },
    },
    {
      label: "(d)",
      marks: 1,
      prompt: "A signal leaves P and arrives at Q. Calculate its speed.",
      answer: {
        kind: "number",
        symbol: "v",
        quantity: "speed",
        value: () => signal,
        mistakes: [{ value: () => 1 / signal, message: "That’s cΔt/Δx. Speed is distance over time: Δx/cΔt." }],
      },
      solution: [{ text: <>v/c = Δx/cΔt = 2/5 = {f(signal)}.</> }],
    },
    {
      label: "(e)",
      marks: 2,
      prompt: "Determine the speed of a frame in which P and R happen at the same time.",
      answer: {
        kind: "number",
        symbol: "v",
        quantity: "speed",
        value: () => together,
        mistakes: [{ value: () => 1 / together, message: "That’s faster than light. Set γ(cΔt − (v/c)Δx) to zero." }],
      },
      hints: [<>Δct′ = γ(cΔt − (v/c)Δx) = 0.</>],
      solution: [
        {
          text: (
            <>
              3 − (<i>v</i>/<i>c</i>) × 6 = 0, so <i>v</i> = {f(together)}
              <i>c</i>.
            </>
          ),
        },
      ],
    },
    {
      label: "(f)",
      marks: 2,
      prompt: "Another observer says R happened before P. Explain why that can’t lead to a paradox, but Q before P would.",
      answer: {
        kind: "explain",
        points: [
          "(Δs)² is the same in every frame, so P to Q is timelike and P to R spacelike for every observer.",
          "For timelike events, every frame agrees on the order, so no observer sees Q before P: cause stays before effect.",
          "P and R can’t affect each other, so their order changing breaks no cause and effect.",
        ],
      },
    },
  ],
  takeaway: (
    <>
      If (Δ<i>s</i>)² &gt; 0, every frame agrees on which event came first, and one could cause the other. If it’s
      negative, the order depends on the frame, and neither can cause the other.
    </>
  ),
  world: { scene: { events: [event("p", 1, P, "P"), event("q", 2, Q, "Q"), event("r", 3, R, "R")] } },
});
