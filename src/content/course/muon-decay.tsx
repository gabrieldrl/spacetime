import { changeWorld, defineLesson } from "@/learn";
import { ctIn, event, f, frame, g, showMeasurement } from "../build";

// Muon decay as evidence: without relativity, almost none would reach the
// ground; with it, Earth's time dilation and the muon's length contraction
// both say far more do.

const BETA = 0.98;
const HEIGHT = 3; // km
const HALF_LIFE = 1.5; // µs, in the muon's own frame
const KM_PER_MICROSECOND = 0.299792458;

const muon = frame("muon", 1, BETA, { x: 0, ct: 0 }, "Muon");
const groundAt = { x: HEIGHT, ct: HEIGHT / BETA };
const gamma = g(BETA);

/** Times in µs, as the world shows them in km and µs. */
const us = (ct: number) => ct / KM_PER_MICROSECOND;
const earthTime = () => groundAt.ct;
const muonTime = () => ctIn(muon, groundAt);
const halfLives = (ct: number) => us(ct) / HALF_LIFE;
const percent = (ct: number) => 100 * 0.5 ** halfLives(ct);

export const muonDecay = defineLesson({
  id: "muon-decay",
  title: "Evidence: muon decay",
  world: {
    scene: { frames: [muon], events: [event("made", 1, { x: 0, ct: 0 }, "Made"), event("ground", 2, groundAt, "Ground")] },
    settings: { units: "km", relativity: "galilean" },
  },
  steps: [
    {
      body: (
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
          <p>First, what Newton would predict. This diagram starts in Galilean relativity.</p>
        </>
      ),
      prompt: "How long does a muon take to reach the ground?",
      answer: {
        kind: "number",
        symbol: "Δt",
        quantity: "time",
        value: earthTime,
      },
      hints: [<>c = 0.300 km/µs, so the muon covers {BETA} × 0.300 km each µs.</>],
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
      prompt: "How many half-lives is that?",
      answer: {
        kind: "number",
        symbol: "n",
        quantity: "number",
        value: () => halfLives(earthTime()),
        mistakes: [{ value: () => HALF_LIFE / us(earthTime()), message: "Other way up: divide the time by the half-life." }],
      },
      solution: [
        {
          text: (
            <>
              <i>n</i> = {f(us(earthTime()))} / {HALF_LIFE} = {f(halfLives(earthTime()))}.
            </>
          ),
        },
      ],
    },
    {
      prompt: "What percentage of the muons would reach the ground?",
      answer: {
        kind: "number",
        symbol: "P",
        quantity: "number",
        value: () => percent(earthTime()),
        mistakes: [
          {
            value: () => percent(earthTime()) / 100,
            message: "That’s the fraction. Multiply by 100 for a percentage.",
          },
        ],
      },
      hints: [
        <>
          Each half-life leaves half of them: (½)<sup>n</sup>.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              (½)<sup>{f(halfLives(earthTime()))}</sup> = {f(percent(earthTime()) / 100, 4)}, so about{" "}
              {f(percent(earthTime()))}%: almost none.
            </>
          ),
        },
      ],
    },
    {
      world: changeWorld((act) => act.setRelativity("special")),
      body: (
        <>
          <p>
            But detectors on the ground find far more muons than that. The diagram now uses special relativity: the
            muon’s axes tilt in.
          </p>
          <p>In Earth’s frame, the muon’s clock runs slow.</p>
        </>
      ),
      prompt: "How much time passes on the muon’s own clock during the trip?",
      answer: {
        kind: "number",
        symbol: "Δt₀",
        quantity: "time",
        value: muonTime,
        mistakes: [
          { value: () => earthTime(), message: "That’s Earth’s time. The muon’s clock reads less." },
          { value: () => earthTime() * gamma, message: "You’ve multiplied by γ. The moving clock runs slow, so divide." },
        ],
      },
      hints: [
        <>
          Δ<i>t</i>₀ = Δ<i>t</i>/γ, and γ = {f(gamma, 3)} at {BETA}
          <i>c</i>.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              Δ<i>t</i>₀ = {f(us(earthTime()))} / {f(gamma, 3)} = {f(us(muonTime()))} µs. Set <b>Time in</b> to the muon
              to see its clock.
            </>
          ),
          apply: (act) => {
            act.setObserver("muon");
            showMeasurement(act, { kind: "event", id: "made" }, { kind: "event", id: "ground" });
          },
        },
      ],
    },
    {
      prompt: "What percentage reach the ground now?",
      answer: {
        kind: "number",
        symbol: "P",
        quantity: "number",
        value: () => percent(muonTime()),
        mistakes: [{ value: () => percent(earthTime()), message: "That’s Newton’s answer. Use the muon’s own time." }],
      },
      solution: [
        {
          text: (
            <>
              {f(us(muonTime()))} µs is {f(halfLives(muonTime()))} half-lives, so (½)<sup>{f(halfLives(muonTime()))}</sup> ={" "}
              {f(percent(muonTime()) / 100, 3)}: about {f(percent(muonTime()), 0)}%.
            </>
          ),
        },
      ],
    },
    {
      body: (
        <>
          <p>In the muon’s frame, its clock runs normally. The ground rushes up at {BETA}c instead.</p>
        </>
      ),
      prompt: "How thick is the atmosphere the muon crosses, in its own frame?",
      answer: {
        kind: "number",
        symbol: "L",
        quantity: "length",
        value: () => HEIGHT / gamma,
        mistakes: [
          { value: () => HEIGHT, message: "That’s the height in Earth’s frame, its proper length." },
          { value: () => HEIGHT * gamma, message: "You’ve multiplied by γ. The atmosphere moves in the muon’s frame, so it’s shorter." },
        ],
      },
      solution: [
        {
          text: (
            <>
              <i>L</i> = {HEIGHT} / {f(gamma, 3)} = {f(HEIGHT / gamma, 3)} km. At {BETA}
              <i>c</i>, that takes {f(us(muonTime()))} µs: the same time, so the same {f(percent(muonTime()), 0)}% survive.
            </>
          ),
        },
      ],
    },
    {
      prompt: "Explain why muon decay is evidence for special relativity.",
      answer: {
        kind: "explain",
        points: [
          "Without relativity, the trip takes many half-lives, so almost no muons would reach the ground.",
          "Far more are detected at the ground than that predicts.",
          "Time dilation in Earth’s frame, or length contraction in the muon’s, gives the number that’s measured.",
        ],
      },
    },
  ],
  takeaway: (
    <>
      Newton predicts almost no muons reach the ground; far more do. Earth explains it with time dilation, the muon with
      length contraction, and both agree on what the muon’s clock reads.
    </>
  ),
});
