import { defineProblem } from "@/learn";
import { ctIn, event, f, frame, g, showMeasurement } from "../build";

// Muons made high in the atmosphere reach the ground: time dilation in
// Earth's frame, length contraction in the muon's, and the same answer.

const BETA = 0.99;
const HEIGHT = 10; // km
const HALF_LIFE = 1.5; // µs, in the muon's frame
const KM_PER_MICROSECOND = 0.299792458;

const muon = frame("muon", 1, BETA, { x: 0, ct: 0 }, "Muon");
const groundAt = { x: HEIGHT, ct: HEIGHT / BETA };
const made = event("made", 1, { x: 0, ct: 0 }, "Made");
const ground = event("ground", 2, groundAt, "Ground");
const gamma = g(BETA);

/** Times in µs, as the world shows them in km and µs. */
const us = (ct: number) => ct / KM_PER_MICROSECOND;
const earthTime = () => groundAt.ct;
const muonTime = () => ctIn(muon, groundAt);
const surviving = (microseconds: number) => 0.5 ** (microseconds / HALF_LIFE);

export const muons = defineProblem({
  id: "muons",
  title: "Muons in the atmosphere",
  intro: (
    <>
      <p>Muons are made when cosmic rays hit the upper atmosphere. They travel straight down to the ground.</p>
      <ul>
        <li>Height they’re made at: {HEIGHT} km</li>
        <li>
          Speed: {BETA}
          <i>c</i>
        </li>
        <li>Half-life, in a muon’s own frame: {HALF_LIFE} µs</li>
      </ul>
      <p>
        Take <i>x</i> as the distance down from where they’re made.
      </p>
    </>
  ),
  steps: [
    {
      label: "(a)",
      marks: 2,
      prompt: "Calculate the time a muon takes to reach the ground, in Earth’s frame.",
      answer: {
        kind: "number",
        symbol: "Δt",
        quantity: "time",
        value: earthTime,
        mistakes: [{ value: muonTime, message: "That’s the time in the muon’s frame. In Earth’s frame, it’s distance over speed." }],
      },
      hints: [<>c = 0.300 km/µs, so the muon covers 0.99 × 0.300 km each µs.</>],
      solution: [
        {
          text: (
            <>
              Δ<i>t</i> = {HEIGHT} km / ({BETA} × 0.300 km/µs) = {f(us(earthTime()))} µs.
            </>
          ),
          apply: (act) => showMeasurement(act, { kind: "event", id: "made" }, { kind: "event", id: "ground" }),
        },
      ],
    },
    {
      label: "(b)",
      marks: 1,
      prompt: "Calculate γ for the muon.",
      answer: { kind: "number", symbol: "γ", quantity: "number", value: () => gamma },
      solution: [{ text: <>γ = 1/√(1 − 0.99²) = {f(gamma, 3)}.</> }],
    },
    {
      label: "(c)",
      marks: 2,
      prompt: "Calculate the time the journey takes in the muon’s frame.",
      answer: {
        kind: "number",
        symbol: "Δt₀",
        quantity: "time",
        value: muonTime,
        mistakes: [{ value: () => earthTime() * gamma, message: "You’ve multiplied by γ. The muon’s own time is the shortest: divide." }],
      },
      solution: [
        {
          text: (
            <>
              The muon is at both events, so its time is proper: Δ<i>t</i>₀ = Δ<i>t</i>/γ = {f(us(earthTime()))} /{" "}
              {f(gamma, 3)} = {f(us(muonTime()))} µs.
            </>
          ),
        },
      ],
    },
    {
      label: "(d)",
      marks: 2,
      prompt: "Calculate the fraction of muons that reach the ground.",
      answer: {
        kind: "number",
        symbol: "N/N₀",
        quantity: "number",
        value: () => surviving(us(muonTime())),
        mistakes: [
          {
            value: () => surviving(us(earthTime())),
            message: "That uses Earth’s time. The half-life is in the muon’s frame, so use the muon’s time from (c).",
          },
        ],
      },
      hints: [<>Work out how many half-lives pass in the muon’s frame, n = Δt₀ / {HALF_LIFE} µs. Then N/N₀ = (½)ⁿ.</>],
      solution: [
        {
          text: (
            <>
              <i>n</i> = {f(us(muonTime()))} / {HALF_LIFE} = {f(us(muonTime()) / HALF_LIFE)} half-lives, so <i>N</i>/
              <i>N</i>₀ = 0.5^{f(us(muonTime()) / HALF_LIFE)} = {f(surviving(us(muonTime())), 3)}. Without time dilation, it
              would be about {surviving(us(earthTime())).toExponential(1)}.
            </>
          ),
        },
      ],
    },
    {
      label: "(e)",
      marks: 2,
      prompt: "Calculate the thickness of the atmosphere the muon passes through, in its own frame.",
      answer: {
        kind: "number",
        symbol: "L",
        quantity: "length",
        value: () => HEIGHT / gamma,
        mistakes: [{ value: () => HEIGHT * gamma, message: "You’ve multiplied by γ. The moving atmosphere is contracted: divide." }],
      },
      solution: [
        {
          text: (
            <>
              The atmosphere is at rest in Earth’s frame, so {HEIGHT} km is its proper length. <i>L</i> = {HEIGHT} /{" "}
              {f(gamma, 3)} = {f(HEIGHT / gamma)} km.
            </>
          ),
        },
      ],
    },
    {
      label: "(f)",
      marks: 2,
      prompt: "Explain how Earth’s frame and the muon’s frame agree on the fraction that reaches the ground.",
      answer: {
        kind: "explain",
        points: [
          "In Earth’s frame, the muon’s clock runs slow (time dilation), so it lives longer and gets further.",
          "In the muon’s frame, the atmosphere is contracted (length contraction), so it has less distance to cover in its short life.",
          "Both give the same proper time on the muon’s clock, so the same number of half-lives pass.",
        ],
      },
    },
  ],
  takeaway: (
    <>
      Muon decay is evidence for both effects: Earth explains it with time dilation, the muon with length contraction,
      and both agree on what the muon’s clock reads.
    </>
  ),
  world: { scene: { frames: [muon], events: [made, ground] }, settings: { units: "km" }, clock: { range: { from: 0, to: 12 } } },
});
