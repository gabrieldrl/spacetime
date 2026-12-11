import { defineProblem } from "@/learn";
import { f, frame, g, sr } from "../build";
import { velocityIn } from "@/lib/lorentz";

// Two ships head towards each other: Galileo says faster than light,
// relativistic velocity addition says not.

const A_BETA = 0.7;
const B_BETA = -0.5;
const shipA = frame("a", 1, A_BETA, { x: 0, ct: 0 }, "Ship A");
const shipB = frame("b", 2, B_BETA, { x: 0, ct: 0 }, "Ship B");
const galilean = Math.abs(B_BETA - A_BETA);
const bInA = sr(() => velocityIn(shipA, B_BETA));
const closing = Math.abs(bInA);

export const shipsPassing = defineProblem({
  id: "ships-passing",
  title: "Ships passing",
  intro: (
    <>
      <p>Two ships pass each other at the origin. In Earth’s frame, S:</p>
      <ul>
        <li>
          Ship A moves right at {A_BETA}
          <i>c</i>
        </li>
        <li>
          Ship B moves left at {Math.abs(B_BETA)}
          <i>c</i>
        </li>
      </ul>
    </>
  ),
  steps: [
    {
      label: "(a)",
      marks: 1,
      prompt: "Using Galilean relativity, find the speed of ship B in ship A’s frame.",
      answer: {
        kind: "number",
        symbol: "u′",
        quantity: "speed",
        value: () => galilean,
        mistakes: [{ value: () => A_BETA - Math.abs(B_BETA), message: "They move in opposite directions, so their speeds add." }],
      },
      solution: [{ text: <>u′ = u − v = −0.5c − 0.7c = −1.2c: a speed of {f(galilean, 1)}c.</> }],
    },
    {
      label: "(b)",
      marks: 1,
      prompt: "State why this answer can’t be right.",
      answer: {
        kind: "explain",
        points: ["It’s faster than light, and nothing can travel faster than c in any inertial frame."],
      },
    },
    {
      label: "(c)",
      marks: 2,
      prompt: "Calculate the speed of ship B in ship A’s frame.",
      answer: {
        kind: "number",
        symbol: "|u′|",
        quantity: "speed",
        value: () => closing,
        mistakes: [
          { value: () => galilean, message: "That’s Galileo’s answer. Use u′ = (u − v)/(1 − uv/c²)." },
          {
            value: () => Math.abs((B_BETA - A_BETA) / (1 + B_BETA * A_BETA)),
            message: "Check the sign in the bottom: it’s 1 − uv/c², with u = −0.5c.",
          },
        ],
      },
      hints: [
        <>
          Take right as positive: <i>u</i> = −0.5<i>c</i> and <i>v</i> = 0.7<i>c</i>.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              <i>u′</i> = (−0.5 − 0.7)/(1 − (−0.5)(0.7)) = −1.2/1.35 = {f(bInA, 3)}
              <i>c</i>: a speed of {f(closing, 3)}
              <i>c</i>, slower than light.
            </>
          ),
          apply: (act) => {
            act.setObserver("a");
            act.select({ kind: "frame", id: "b" });
          },
        },
      ],
    },
    {
      label: "(d)",
      marks: 1,
      prompt: "Ship B is 100 m long in its own frame. How long is it in ship A’s frame?",
      answer: {
        kind: "number",
        symbol: "L",
        quantity: "number",
        unit: "m",
        value: () => 100 / g(closing),
        mistakes: [
          { value: () => 100 / g(Math.abs(B_BETA)), message: "That’s its length in S. Use B’s speed in A’s frame." },
          { value: () => 100 * g(closing), message: "You’ve multiplied by γ. A moving ship is shorter." },
        ],
      },
      hints: [<>Use B’s speed in A’s frame, from (c), to find γ.</>],
      solution: [
        {
          text: (
            <>
              γ = 1/√(1 − {f(closing, 3)}²) = {f(g(closing), 3)}, so <i>L</i> = 100/{f(g(closing), 3)} ={" "}
              {f(100 / g(closing), 1)} m.
            </>
          ),
        },
      ],
    },
  ],
  takeaway: (
    <>
      Velocities don’t simply add near <i>c</i>. With <i>u′</i> = (<i>u</i> − <i>v</i>)/(1 − <i>uv</i>/<i>c</i>²), no
      ship ever sees another moving faster than light.
    </>
  ),
  world: { scene: { frames: [shipA, shipB] } },
});
