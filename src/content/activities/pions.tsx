import { defineProblem } from "@/learn";
import { ctIn, event, f, frame, g, showMeasurement } from "../build";

// Pions from an accelerator reach a detector: time dilation in the lab,
// length contraction for the pion, and what Newton would have predicted.

const BETA = 0.95;
const DISTANCE = 9; // m
const HALF_LIFE = 18; // ns, in the pion's own frame
const M_PER_NS = 0.299792458;

const pion = frame("pion", 1, BETA, { x: 0, ct: 0 }, "Pion");
const detectorAt = { x: DISTANCE, ct: DISTANCE / BETA };
const gamma = g(BETA);
/** Times in ns, from ct in metres. */
const ns = (ct: number) => ct / M_PER_NS;
const labTime = () => ns(detectorAt.ct);
const pionTime = () => ns(ctIn(pion, detectorAt));
const surviving = (time: number) => 0.5 ** (time / HALF_LIFE);

export const pions = defineProblem({
  id: "pions",
  title: "Pions reach a detector",
  intro: (
    <>
      <p>An accelerator makes pions, which fly to a detector.</p>
      <ul>
        <li>Distance to the detector, in the lab: {DISTANCE}.0 m</li>
        <li>
          Speed: {BETA}
          <i>c</i>
        </li>
        <li>Half-life, in a pion’s own frame: {HALF_LIFE} ns</li>
      </ul>
      <p>
        On the diagram, <i>x</i> and <i>ct</i> are in metres.
      </p>
    </>
  ),
  steps: [
    {
      label: "(a)",
      marks: 1,
      prompt: "Calculate γ for the pions.",
      answer: { kind: "number", symbol: "γ", quantity: "number", value: () => gamma },
      solution: [{ text: <>γ = 1/√(1 − 0.95²) = {f(gamma, 3)}.</> }],
    },
    {
      label: "(b)",
      marks: 1,
      prompt: "Calculate the time a pion takes to reach the detector in the lab frame.",
      answer: {
        kind: "number",
        symbol: "Δt",
        quantity: "number",
        unit: "ns",
        value: labTime,
        mistakes: [{ value: pionTime, message: "That’s the pion’s own time. In the lab, it’s distance over speed." }],
      },
      hints: [<>c = 0.300 m/ns.</>],
      solution: [
        {
          text: (
            <>
              Δ<i>t</i> = {DISTANCE}.0 m / ({BETA} × 0.300 m/ns) = {f(labTime(), 1)} ns.
            </>
          ),
          apply: (act) => showMeasurement(act, { kind: "event", id: "made" }, { kind: "event", id: "detector" }),
        },
      ],
    },
    {
      label: "(c)",
      marks: 2,
      prompt: "Calculate the time that passes for a pion on its way to the detector.",
      answer: {
        kind: "number",
        symbol: "Δt₀",
        quantity: "number",
        unit: "ns",
        value: pionTime,
        mistakes: [{ value: () => labTime() * gamma, message: "You’ve multiplied by γ. The pion’s clock runs slow, so divide." }],
      },
      solution: [
        {
          text: (
            <>
              Δ<i>t</i>₀ = Δ<i>t</i>/γ = {f(labTime(), 1)}/{f(gamma, 3)} = {f(pionTime(), 2)} ns.
            </>
          ),
          apply: (act) => act.setObserver("pion"),
        },
      ],
    },
    {
      label: "(d)",
      marks: 2,
      prompt: "Calculate the fraction of pions that reach the detector.",
      answer: {
        kind: "number",
        symbol: "N/N₀",
        quantity: "number",
        value: () => surviving(pionTime()),
        mistakes: [{ value: () => surviving(labTime()), message: "That uses the lab’s time. The half-life is in the pion’s frame." }],
      },
      hints: [<>N/N₀ = (½)^(Δt₀/half-life).</>],
      solution: [
        {
          text: (
            <>
              <i>N</i>/<i>N</i>₀ = (½)<sup>{f(pionTime(), 2)}/{HALF_LIFE}</sup> = {f(surviving(pionTime()), 3)}.
            </>
          ),
        },
      ],
    },
    {
      label: "(e)",
      marks: 1,
      prompt: "Without relativity, what fraction would have been predicted?",
      answer: {
        kind: "number",
        symbol: "N/N₀",
        quantity: "number",
        value: () => surviving(labTime()),
        mistakes: [{ value: () => surviving(pionTime()), message: "That’s the relativistic answer. Without it, use the lab’s time." }],
      },
      solution: [
        {
          text: (
            <>
              (½)<sup>{f(labTime(), 1)}/{HALF_LIFE}</sup> = {f(surviving(labTime()), 3)}: fewer than half as many.
            </>
          ),
        },
      ],
    },
    {
      label: "(f)",
      marks: 1,
      prompt: "Calculate the distance to the detector in a pion’s frame.",
      answer: {
        kind: "number",
        symbol: "L",
        quantity: "number",
        unit: "m",
        value: () => DISTANCE / gamma,
        mistakes: [{ value: () => DISTANCE * gamma, message: "You’ve multiplied by γ. The lab moves in the pion’s frame, so it’s shorter." }],
      },
      solution: [
        {
          text: (
            <>
              <i>L</i> = {DISTANCE}.0/{f(gamma, 3)} = {f(DISTANCE / gamma)} m. At {BETA}c that takes {f(pionTime(), 2)} ns,
              the same as (c).
            </>
          ),
        },
      ],
    },
  ],
  takeaway: (
    <>
      Like muons, pions reach the detector in greater numbers than Newton predicts. The lab says their clocks run slow;
      the pions say the distance is shorter.
    </>
  ),
  world: {
    scene: { frames: [pion], events: [event("made", 1, { x: 0, ct: 0 }, "Made"), event("detector", 2, detectorAt, "Detector")] },
  },
});
