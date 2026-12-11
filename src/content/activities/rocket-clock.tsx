import { defineProblem } from "@/learn";
import { ctIn, event, f, frame, g, showMeasurement } from "../build";

// A rocket at 0.8c reaches a beacon 8 ly away: γ, both frames' times, the
// distance in the rocket's frame, and which time is proper.

const rocket = frame("rocket", 1, 0.8, { x: 0, ct: 0 }, "Rocket");
const beaconAt = { x: 8, ct: 10 };
const launch = event("launch", 1, { x: 0, ct: 0 }, "Launch");
const beacon = event("beacon", 2, beaconAt, "Beacon");
const gamma = g(rocket.beta);
const properTime = () => ctIn(rocket, beaconAt);
const contracted = () => beaconAt.x / gamma;

export const rocketClock = defineProblem({
  id: "rocket-clock",
  title: "Rocket to a beacon",
  intro: (
    <>
      <p>
        A rocket leaves Earth at 0.8<i>c</i> and travels to a beacon.
      </p>
      <p>In Earth’s frame, S, the beacon is 8 ly away and at rest.</p>
    </>
  ),
  steps: [
    {
      label: "(a)",
      marks: 1,
      prompt: "Calculate the Lorentz factor γ for the rocket.",
      answer: {
        kind: "number",
        symbol: "γ",
        quantity: "number",
        value: () => gamma,
        mistakes: [{ value: () => 1 / gamma, message: "That’s 1/γ. Take one over it." }],
      },
      solution: [{ text: <>γ = 1/√(1 − 0.8²) = 1/0.6 = {f(gamma, 3)}.</> }],
    },
    {
      label: "(b)",
      marks: 1,
      prompt: "Calculate the time the journey takes in Earth’s frame.",
      answer: {
        kind: "number",
        symbol: "Δt",
        quantity: "time",
        value: () => beaconAt.ct,
        mistakes: [{ value: () => beaconAt.x * rocket.beta, message: "Divide the distance by the speed: 8 ly / 0.8c." }],
      },
      solution: [{ text: <>Δt = 8 ly / 0.8c = {beaconAt.ct} years.</> }],
    },
    {
      label: "(c)",
      marks: 2,
      prompt: "Calculate the time the journey takes on the rocket’s own clock.",
      answer: {
        kind: "number",
        symbol: "Δt₀",
        quantity: "time",
        value: properTime,
        mistakes: [
          { value: () => beaconAt.ct, message: "That’s the time in Earth’s frame. The rocket’s clock is the moving one." },
          { value: () => beaconAt.ct * gamma, message: "You’ve multiplied by γ. The clock at both events shows the least time: divide." },
        ],
      },
      hints: [
        "The rocket’s clock is at both events, leaving and passing the beacon, so it reads the proper time between them.",
        <>
          Measure between Launch and Beacon, or use Δ<i>t</i> = γΔ<i>t</i>₀.
        </>,
      ],
      solution: [
        {
          text: <>Δt₀ = Δt/γ = 10 / {f(gamma, 3)} = {f(properTime())} years.</>,
          apply: (act) => showMeasurement(act, { kind: "event", id: "launch" }, { kind: "event", id: "beacon" }),
        },
      ],
    },
    {
      label: "(d)",
      marks: 2,
      prompt: "Calculate the distance from Earth to the beacon in the rocket’s frame.",
      answer: {
        kind: "number",
        symbol: "L",
        quantity: "length",
        value: contracted,
        mistakes: [
          { value: () => beaconAt.x * gamma, message: "You’ve multiplied by γ. In the rocket’s frame the distance is contracted: divide." },
          { value: () => beaconAt.x, message: "That’s the proper length, in Earth’s frame, where Earth and the beacon are at rest." },
        ],
      },
      hints: [
        <>
          Earth and the beacon are at rest in S, so 8 ly is their proper length. Use <i>L</i> = <i>L</i>₀/γ.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              <i>L</i> = <i>L</i>₀/γ = 8 / {f(gamma, 3)} = {f(contracted())} ly. Check: at 0.8<i>c</i> that takes{" "}
              {f(contracted())} / 0.8 = {f(properTime())} years, as in (c).
            </>
          ),
        },
      ],
    },
    {
      label: "(e)",
      marks: 2,
      prompt: "Explain which of your answers to (b) and (c) is a proper time interval.",
      answer: {
        kind: "explain",
        points: [
          "The rocket’s clock is present at both events: leaving Earth and passing the beacon.",
          "So the rocket’s time, (c), is the proper time; Earth measures the dilated time, (b), with clocks in two places.",
        ],
      },
    },
  ],
  takeaway: (
    <>
      The clock present at both events shows the proper time, the shortest. The distance between things at rest in a
      frame is the proper length, the longest. The rocket’s shorter time and shorter distance agree with each other.
    </>
  ),
  world: { scene: { frames: [rocket], events: [launch, beacon] }, settings: { units: "ly" } },
});
