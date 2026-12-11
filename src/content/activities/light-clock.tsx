import { defineProblem } from "@/learn";
import { fromFrame } from "@/lib/lorentz";
import { event, f, frame, g, showMeasurement, sr } from "../build";

// A light clock across a ship: its light runs further in Earth's frame, so
// each tick takes γ times longer.

const BETA = 0.8;
const GAP = 3; // m, between the mirrors
const M_PER_NS = 0.299792458;
const ship = frame("ship", 1, BETA, { x: 0, ct: 0 }, "Ship");
const gamma = g(BETA);
const properTick = (2 * GAP) / M_PER_NS; // ns
const earthTick = properTick * gamma;
// One tick on the diagram: the ship's clock reads 1 at Tick 1.
const tick1 = sr(() => fromFrame(ship, { x: 0, ct: 1 }));

export const lightClock = defineProblem({
  id: "light-clock",
  title: "The light clock",
  intro: (
    <>
      <p>
        A light clock is two mirrors {GAP}.0 m apart, with a pulse of light bouncing between them. One tick is a round trip.
      </p>
      <p>
        The clock is in a ship moving at {BETA}
        <i>c</i>, with its mirrors across the direction of motion. The diagram shows the ship’s worldline, and one tick
        of the clock, from <b>Tick 0</b> to <b>Tick 1</b>.
      </p>
    </>
  ),
  steps: [
    {
      label: "(a)",
      marks: 1,
      prompt: "Calculate the time for one tick in the ship’s frame.",
      answer: {
        kind: "number",
        symbol: "Δt₀",
        quantity: "number",
        unit: "ns",
        value: () => properTick,
        mistakes: [{ value: () => properTick / 2, message: "That’s one way. A tick is there and back." }],
      },
      hints: [<>c = 0.300 m/ns.</>],
      solution: [
        {
          text: (
            <>
              Δ<i>t</i>₀ = 2 × {GAP}.0 m / 0.300 m/ns = {f(properTick, 1)} ns.
            </>
          ),
        },
      ],
    },
    {
      label: "(b)",
      marks: 2,
      prompt:
        "In Earth’s frame, the mirrors move sideways as the light crosses, so it travels on a diagonal. Calculate the time for one tick in Earth’s frame.",
      answer: {
        kind: "number",
        symbol: "Δt",
        quantity: "number",
        unit: "ns",
        value: () => earthTick,
        mistakes: [
          { value: () => properTick, message: "That’s the ship’s time. In Earth’s frame, the light goes further." },
          { value: () => properTick / gamma, message: "The diagonal is longer than the gap, so the tick takes longer, not shorter." },
        ],
      },
      hints: [
        <>
          In half a tick, Δ<i>t</i>/2, light travels <i>c</i>Δ<i>t</i>/2 along the diagonal while the mirror moves{" "}
          <i>v</i>Δ<i>t</i>/2. Use Pythagoras with the {GAP}.0 m gap.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              (<i>c</i>Δ<i>t</i>/2)² = {GAP}² + (<i>v</i>Δ<i>t</i>/2)², so Δ<i>t</i> = 2 × {GAP}/(<i>c</i>√(1 − {BETA}²)) =
              {" "}
              {f(properTick, 1)}/{f(1 / gamma, 2)} = {f(earthTick, 1)} ns.
            </>
          ),
        },
      ],
    },
    {
      label: "(c)",
      marks: 1,
      prompt: "Use the diagram to find the ratio of the tick in Earth’s frame to the tick in the ship’s frame.",
      answer: {
        kind: "number",
        symbol: "Δt/Δt₀",
        quantity: "number",
        value: () => gamma,
        mistakes: [{ value: () => 1 / gamma, message: "Other way up: Earth’s time over the ship’s." }],
      },
      hints: [<>Measure between Tick 0 and Tick 1: it shows cΔt in S, and the proper time on the ship.</>],
      solution: [
        {
          text: (
            <>
              The measurement shows <i>c</i>Δ<i>t</i> = {f(tick1.ct, 3)} and a proper time of 1, so the ratio is{" "}
              {f(gamma, 3)}: γ, as in (b).
            </>
          ),
          apply: (act) => showMeasurement(act, { kind: "event", id: "t0" }, { kind: "event", id: "t1" }),
        },
      ],
    },
    {
      label: "(d)",
      marks: 2,
      prompt: "Explain, using the postulates, why the moving clock runs slow.",
      answer: {
        kind: "explain",
        points: [
          "Light travels at c in both frames, by the second postulate.",
          "In Earth’s frame, the light’s diagonal path is longer than the gap, so each tick takes longer: Δt = γΔt₀.",
        ],
      },
    },
  ],
  takeaway: (
    <>
      Light moves at <i>c</i> in every frame, but its path across a moving clock is longer. So a moving clock ticks
      slower, by γ.
    </>
  ),
  world: { scene: { frames: [ship], events: [event("t0", 1, { x: 0, ct: 0 }, "Tick 0"), event("t1", 2, tick1, "Tick 1")] } },
});
