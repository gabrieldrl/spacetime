import { defineProblem } from "@/learn";
import { ctIn, event, f, frame, g, showMeasurement } from "../build";

// The twin paradox, as an extension: the traveller turns round, so the two
// twins aren't symmetric, and the traveller ages less.

const BETA = 0.6;
const gamma = g(BETA);
const STAR = 3; // ly
const turnAt = { x: STAR, ct: STAR / BETA };
const backAt = { x: 0, ct: 2 * turnAt.ct };
const out = frame("out", 1, BETA, { x: 0, ct: 0 }, "Outbound");
const inbound = frame("in", 2, -BETA, turnAt, "Inbound");
const legTime = ctIn(out, turnAt);

export const twins = defineProblem({
  id: "twins",
  title: "The twins (extension)",
  intro: (
    <>
      <p>
        One twin stays on Earth. The other travels to a star {STAR} ly away, in Earth’s frame, at {BETA}
        <i>c</i>, turns round at once, and comes back at {BETA}
        <i>c</i>.
      </p>
      <p>The diagram shows the trip: Leave, Turn and Return.</p>
    </>
  ),
  steps: [
    {
      label: "(a)",
      marks: 1,
      prompt: "Calculate the time the trip takes for the twin on Earth.",
      answer: {
        kind: "number",
        symbol: "Δt",
        quantity: "time",
        value: () => backAt.ct,
        mistakes: [{ value: () => turnAt.ct, message: "That’s one way. The traveller comes back too." }],
      },
      solution: [
        {
          text: (
            <>
              Δ<i>t</i> = 2 × {STAR} ly / {BETA}
              <i>c</i> = {f(backAt.ct, 1)} yr.
            </>
          ),
          apply: (act) => showMeasurement(act, { kind: "event", id: "leave" }, { kind: "event", id: "return" }),
        },
      ],
    },
    {
      label: "(b)",
      marks: 2,
      prompt: "Calculate the time the trip takes for the travelling twin.",
      answer: {
        kind: "number",
        symbol: "Δt₀",
        quantity: "time",
        value: () => 2 * legTime,
        mistakes: [
          { value: () => legTime, message: "That’s one leg. Add the way back." },
          { value: () => backAt.ct * gamma, message: "You’ve multiplied by γ. The traveller’s clock runs slow, so divide." },
        ],
      },
      hints: [<>Each leg is proper time for the traveller: Δt₀ = Δt/γ.</>],
      solution: [
        {
          text: (
            <>
              Each leg: {f(turnAt.ct, 1)}/{f(gamma, 2)} = {f(legTime, 1)} yr, so {f(2 * legTime, 1)} yr in all.
            </>
          ),
          apply: (act) => showMeasurement(act, { kind: "event", id: "leave" }, { kind: "event", id: "turn" }),
        },
      ],
    },
    {
      label: "(c)",
      marks: 1,
      prompt: "Calculate the distance to the star in the traveller’s frame on the way out.",
      answer: {
        kind: "number",
        symbol: "L",
        quantity: "length",
        value: () => STAR / gamma,
        mistakes: [{ value: () => STAR * gamma, message: "You’ve multiplied by γ. The distance moves in the traveller’s frame." }],
      },
      solution: [
        {
          text: (
            <>
              <i>L</i> = {STAR}/{f(gamma, 2)} = {f(STAR / gamma, 1)} ly, covered at {BETA}
              <i>c</i> in {f(legTime, 1)} yr: the same as (b).
            </>
          ),
        },
      ],
    },
    {
      label: "(d)",
      marks: 1,
      prompt: "Each twin sees the other’s clock run slow while the traveller moves steadily. Why isn’t the situation symmetric?",
      answer: {
        kind: "choice",
        options: [
          {
            label: "The traveller changes frame at the turn; the Earth twin stays in one",
            correct: true,
            why: "Correct: only the Earth twin is in one inertial frame throughout. The traveller’s “now” swings round at the turn.",
          },
          { label: "The traveller is the one really moving", why: "Not quite. No inertial frame is special: the asymmetry comes from the turn." },
          { label: "Earth is more massive", why: "Not quite. Mass doesn’t come into it: the traveller accelerates, the Earth twin doesn’t." },
        ],
      },
    },
    {
      label: "(e)",
      marks: 2,
      prompt: "Explain, using the spacetime interval, why the traveller is younger when they meet again.",
      answer: {
        kind: "explain",
        points: [
          "Each twin’s age is the proper time along their worldline, Δs/c, which every frame agrees on.",
          "The Earth twin’s worldline is straight, so its proper time is longest; the traveller’s bent worldline has less: 8 years against 10.",
        ],
      },
    },
  ],
  takeaway: (
    <>
      The twin who turns round ages less. Between two meetings, the straight, unaccelerated worldline has the most proper
      time.
    </>
  ),
  world: {
    scene: {
      frames: [out, inbound],
      events: [event("leave", 1, { x: 0, ct: 0 }, "Leave"), event("turn", 2, turnAt, "Turn"), event("return", 3, backAt, "Return")],
    },
    settings: { units: "ly" },
  },
});
