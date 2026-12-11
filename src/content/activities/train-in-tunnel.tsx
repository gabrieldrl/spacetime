import { defineProblem } from "@/learn";
import { ctIn, event, f, frame, g, showMeasurement } from "../build";

// The train-and-tunnel paradox: it fits in the tunnel's frame and not in
// the train's, and both are right.

const BETA = 0.6;
const gamma = g(BETA);
const TRAIN = 10; // ls, its proper length
const TUNNEL = 9; // ls, its proper length
const trainInS = TRAIN / gamma;
const rear = frame("rear", 1, BETA, { x: 0, ct: 0 }, "Rear");
const front = frame("front", 2, BETA, { x: trainInS, ct: 0 }, "Front");
const entrance = frame("entrance", 3, 0, { x: 0, ct: 0 }, "Entrance");
const exit = frame("exit", 4, 0, { x: TUNNEL, ct: 0 }, "Exit");
// The rear enters at the origin; the front reaches the exit when trainInS + βct = TUNNEL.
const R = { x: 0, ct: 0 };
const F = { x: TUNNEL, ct: (TUNNEL - trainInS) / BETA };
const fInTrain = ctIn(rear, F);

export const trainInTunnel = defineProblem({
  id: "train-in-tunnel",
  title: "Train in a tunnel",
  intro: (
    <>
      <p>
        A train {TRAIN} ls long, in its own frame, heads through a tunnel {TUNNEL} ls long, in the tunnel’s frame S. The
        train moves at {BETA}
        <i>c</i>.
      </p>
      <ul>
        <li>
          <b>R</b>: the train’s rear enters the tunnel.
        </li>
        <li>
          <b>F</b>: the train’s front leaves the tunnel.
        </li>
      </ul>
    </>
  ),
  steps: [
    {
      label: "(a)",
      marks: 1,
      prompt: "Calculate the length of the train in the tunnel’s frame.",
      answer: {
        kind: "number",
        symbol: "L",
        quantity: "length",
        value: () => trainInS,
        mistakes: [{ value: () => TRAIN * gamma, message: "You’ve multiplied by γ. The moving train is shorter." }],
      },
      solution: [
        {
          text: (
            <>
              <i>L</i> = {TRAIN}/{f(gamma, 2)} = {f(trainInS)} ls.
            </>
          ),
          apply: (act) => showMeasurement(act, { kind: "frame", id: "rear" }, { kind: "frame", id: "front" }),
        },
      ],
    },
    {
      label: "(b)",
      marks: 1,
      prompt: "Calculate the length of the tunnel in the train’s frame.",
      answer: {
        kind: "number",
        symbol: "L",
        quantity: "length",
        value: () => TUNNEL / gamma,
        mistakes: [{ value: () => TUNNEL * gamma, message: "You’ve multiplied by γ. The tunnel moves in the train’s frame, so it’s shorter." }],
      },
      solution: [
        {
          text: (
            <>
              <i>L</i> = {TUNNEL}/{f(gamma, 2)} = {f(TUNNEL / gamma)} ls.
            </>
          ),
        },
      ],
    },
    {
      label: "(c)",
      marks: 1,
      prompt: "In the tunnel’s frame, is the whole train inside the tunnel at some moment?",
      answer: {
        kind: "choice",
        options: [
          {
            label: "Yes: R happens before F",
            correct: true,
            why: (
              <>
                Correct: R is at <i>ct</i> = 0 and F at <i>ct</i> = {f(F.ct)}. In between, the whole train is inside.
              </>
            ),
          },
          { label: "No: F happens before R", why: "Not quite. Compare R’s and F’s ct in S." },
          { label: "Only at one instant", why: "Not quite. The train is shorter than the tunnel in S, so it’s inside for a while." },
        ],
      },
    },
    {
      label: "(d)",
      marks: 2,
      prompt: "Calculate the time of F in the train’s frame. R is at ct′ = 0.",
      answer: {
        kind: "number",
        symbol: "ct′",
        quantity: "time",
        value: () => fInTrain,
        mistakes: [{ value: () => F.ct, message: "That’s F’s time in S. Use ct′ = γ(ct − (v/c)x)." }],
      },
      hints: [
        <>
          F is at <i>x</i> = {TUNNEL}, <i>ct</i> = {f(F.ct)} in S. Or set <b>Time in</b> to the train and select F.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              <i>ct′</i> = {f(gamma, 2)} × ({f(F.ct)} − {BETA} × {TUNNEL}) = {f(fInTrain)} s: before R.
            </>
          ),
          apply: (act) => {
            act.setObserver("rear");
            showMeasurement(act, { kind: "event", id: "r" }, { kind: "event", id: "f" });
          },
        },
      ],
    },
    {
      label: "(e)",
      marks: 2,
      prompt: "The train’s driver says the train never fits in the tunnel. Explain why the driver and the tunnel’s frame are both right.",
      answer: {
        kind: "explain",
        points: [
          "In the train’s frame, the tunnel is shorter than the train, and F happens before R: the front leaves before the rear enters.",
          "The frames disagree on the order of R and F, because simultaneity is relative; R and F are spacelike, so neither causes the other and no contradiction arises.",
        ],
      },
    },
  ],
  takeaway: (
    <>
      Whether the train fits depends on when each frame says its ends are inside. The frames disagree on the order of R
      and F, so they can both be right.
    </>
  ),
  world: {
    scene: { frames: [rear, front, entrance, exit], events: [event("r", 1, R, "R"), event("f", 2, F, "F")] },
    settings: { units: "ls" },
  },
});
