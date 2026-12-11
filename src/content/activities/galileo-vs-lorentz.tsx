import { changeWorld, defineProblem } from "@/learn";
import { coordsIn, event, f, frame, g, gal } from "../build";
import { toFrame } from "@/lib/lorentz";

// One event, transformed both ways, then light: Galileo gets its speed
// wrong in the rocket's frame, Lorentz keeps it at c.

const BETA = 0.8;
const rocket = frame("rocket", 1, BETA, { x: 0, ct: 0 }, "Rocket");
const E = { x: 6, ct: 10 };
const galilean = gal(() => toFrame(rocket, E));
const lorentz = coordsIn(rocket, E);
const gamma = g(BETA);

export const galileoVsLorentz = defineProblem({
  id: "galileo-vs-lorentz",
  title: "Galileo or Lorentz?",
  intro: (
    <>
      <p>
        A rocket passes the origin heading right at {BETA}
        <i>c</i>. Event <b>E</b> happens in S at <i>x</i> = 6, <i>ct</i> = 10.
      </p>
      <p>The diagram starts in Galilean relativity.</p>
    </>
  ),
  steps: [
    {
      label: "(a)",
      marks: 2,
      prompt: "Use the Galilean transformation to find E’s coordinates in the rocket’s frame.",
      answer: {
        kind: "numbers",
        fields: [
          {
            symbol: "x′",
            quantity: "length",
            value: () => galilean.x,
            mistakes: [{ value: () => E.x + BETA * E.ct, message: "The rocket moves towards +x, so subtract vt." }],
          },
          { symbol: "ct′", quantity: "time", value: () => galilean.ct },
        ],
      },
      hints: [<>x′ = x − vt, and t′ = t.</>],
      solution: [
        {
          text: (
            <>
              <i>x′</i> = 6 − {BETA} × 10 = {f(galilean.x)}, and <i>ct′</i> = <i>ct</i> = {f(galilean.ct)}.
            </>
          ),
          apply: (act) => act.select({ kind: "event", id: "e" }),
        },
      ],
    },
    {
      label: "(b)",
      marks: 2,
      world: changeWorld((act) => act.setRelativity("special")),
      prompt: "The diagram now uses special relativity. Use the Lorentz transformation to find E’s coordinates.",
      answer: {
        kind: "numbers",
        fields: [
          {
            symbol: "x′",
            quantity: "length",
            value: () => lorentz.x,
            mistakes: [{ value: () => galilean.x, message: "That’s Galileo’s answer. Multiply by γ." }],
          },
          {
            symbol: "ct′",
            quantity: "time",
            value: () => lorentz.ct,
            mistakes: [{ value: () => E.ct, message: "That’s ct in S. Time changes too: ct′ = γ(ct − (v/c)x)." }],
          },
        ],
      },
      hints: [<>γ = {f(gamma, 3)} at {BETA}c.</>],
      solution: [
        {
          text: (
            <>
              <i>x′</i> = {f(gamma, 3)} × (6 − {BETA} × 10) = {f(lorentz.x)}, and <i>ct′</i> = {f(gamma, 3)} × (10 −{" "}
              {BETA} × 6) = {f(lorentz.ct)}.
            </>
          ),
          apply: (act) => act.select({ kind: "event", id: "e" }),
        },
      ],
    },
    {
      label: "(c)",
      marks: 1,
      prompt: "A light pulse leaves the origin heading right. According to Galileo, how fast does it move in the rocket’s frame?",
      answer: {
        kind: "number",
        symbol: "u′",
        quantity: "speed",
        value: () => 1 - BETA,
        mistakes: [{ value: () => 1 + BETA, message: "The rocket chases the light, so subtract: u′ = u − v." }],
      },
      solution: [{ text: <>u′ = u − v = c − {BETA}c = {f(1 - BETA)}c.</> }],
    },
    {
      label: "(d)",
      marks: 1,
      prompt: "And according to the Lorentz transformation?",
      answer: {
        kind: "number",
        symbol: "u′",
        quantity: "speed",
        value: () => 1,
        mistakes: [{ value: () => 1 - BETA, message: "That’s Galileo’s answer. Use u′ = (u − v)/(1 − uv/c²)." }],
      },
      solution: [
        {
          text: (
            <>
              u′ = (1 − {BETA})/(1 − {BETA}) = 1, so <i>c</i>.
            </>
          ),
          apply: (act) => act.drawLine("o", { id: "sol-light", light: "right", name: "Light pulse" }),
        },
      ],
    },
    {
      label: "(e)",
      marks: 1,
      prompt: "Explain which transformation agrees with the postulates of special relativity.",
      answer: {
        kind: "explain",
        points: ["The Lorentz transformation: it keeps the speed of light c in every inertial frame, as the second postulate says."],
      },
    },
  ],
  takeaway: (
    <>
      At speeds near <i>c</i>, Galileo and Lorentz give very different coordinates. Only Lorentz keeps light at <i>c</i>
      in every frame.
    </>
  ),
  world: {
    scene: { frames: [rocket], events: [event("o", 1, { x: 0, ct: 0 }, "Origin"), event("e", 2, E, "E")] },
    settings: { relativity: "galilean" },
  },
});
