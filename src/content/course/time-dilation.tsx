import type { World } from "@/engine";
import { toFrame } from "@/lib/lorentz";
import { defineLesson, newWorld, type Verdict } from "@/learn";
import { coordsIn, ctIn, event, f, frame, g, showMeasurement, sr } from "../build";
import { addedEvents, CLOSE } from "../checks";

// Proper time, then time dilation: a moving clock runs slow, and each frame
// says it of the other's clocks.

const rocket = frame("rocket", 1, 0.6, { x: 0, ct: 0 }, "Rocket");
const gamma = g(rocket.beta);
const TICK = 4;
// Where the rocket's clock reads TICK: x′ = 0, ct′ = TICK, in S.
const tickAt = sr(() => ({ x: rocket.beta * gamma * TICK, ct: gamma * TICK }));
const LAB = 4;
const labAt = { x: 0, ct: LAB };

function checkTick(world: World): Verdict {
  const mine = addedEvents(world, ["o"]);
  if (!mine.length) return { correct: false, message: "Add an event first, on the rocket’s worldline (its ct′ axis)." };
  const inRocket = mine.map(({ at }) => sr(() => toFrame(rocket, at)));
  if (inRocket.some((p) => Math.abs(p.x) <= CLOSE && Math.abs(p.ct - TICK) <= CLOSE)) {
    return { correct: true, message: <>Correct: there the rocket’s clock reads 4, and S says <i>ct</i> = {f(tickAt.ct)}.</> };
  }
  const onLine = inRocket.find((p) => Math.abs(p.x) <= CLOSE);
  if (onLine) return { correct: false, message: <>That’s on the rocket’s worldline, but its clock reads {f(onLine.ct)} there, not 4.</> };
  return { correct: false, message: "Your event isn’t on the rocket’s worldline. Put it on its ct′ axis." };
}

export const timeDilation = defineLesson({
  id: "time-dilation",
  title: "Proper time and time dilation",
  world: { scene: { frames: [rocket], events: [event("o", 1, { x: 0, ct: 0 }, "Launch")] } },
  steps: [
    {
      body: (
        <>
          <p>
            A rocket passes Launch heading right at 0.6<i>c</i>, and its clock reads 0 there.
          </p>
          <p>
            The proper time between two events, Δ<i>t</i>₀, is the time on a clock that’s present at both. Only in its frame
            do the two events happen at the same place.
          </p>
        </>
      ),
    },
    {
      prompt: "Mark the event on the rocket’s worldline where its own clock reads 4.",
      answer: { kind: "construct", check: checkTick },
      hints: [
        <>
          Every event on the rocket’s worldline has <i>x′</i> = 0. Select an event to read its <i>ct′</i> in the
          inspector.
        </>,
        <>
          <i>ct</i> = γ<i>ct′</i> on its worldline, and γ = {f(gamma, 3)} at 0.6<i>c</i>.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              On the rocket’s worldline, <i>ct</i> = γ × 4 = {f(tickAt.ct)} and <i>x</i> = 0.6 × {f(tickAt.ct)} ={" "}
              {f(tickAt.x)}.
            </>
          ),
          apply: (act) =>
            act.select({ kind: "event", id: act.placeEvent({ type: "free", at: tickAt }, { id: "sol-tick", name: "Tick" }) }),
        },
      ],
    },
    {
      prompt: "Between Launch and that event, how much time passes in S?",
      answer: {
        kind: "number",
        symbol: "cΔt",
        quantity: "time",
        value: () => tickAt.ct,
        mistakes: [
          { value: () => TICK, message: "That’s the rocket’s own time, the proper time. S says more passes." },
          { value: () => TICK / gamma, message: "You’ve divided by γ. The moving clock runs slow, so S’s time is longer." },
        ],
      },
      solution: [
        {
          text: (
            <>
              Δ<i>t</i> = γΔ<i>t</i>₀ = {f(gamma, 3)} × 4 = {f(tickAt.ct)}. The rocket’s clock runs slow in S: it reads 4
              while S’s clocks read {f(tickAt.ct)}.
            </>
          ),
        },
      ],
    },
    {
      prompt: "Which clock measures the proper time between the two events?",
      answer: {
        kind: "choice",
        options: [
          {
            label: "The rocket’s",
            correct: true,
            why: "Correct: the rocket’s clock is at both events. S needs clocks in two places to time them.",
          },
          { label: "S’s", why: "Not quite. The events are 3 apart in S, so no single clock at rest in S is at both." },
          { label: "Both, since they agree", why: "Not quite. They don’t agree: 4 on the rocket, 5 in S." },
        ],
      },
    },
    {
      world: newWorld({
        scene: { frames: [rocket], events: [event("o", 1, { x: 0, ct: 0 }, "Launch"), event("lab", 2, labAt, "Lab clock 4")] },
      }),
      body: (
        <>
          <p>
            Now a clock at rest in S, at Launch, reads 4 at <b>Lab clock 4</b>. This time the lab clock is present at both
            events, so it reads the proper time.
          </p>
        </>
      ),
      prompt: "How much time passes between Launch and Lab clock 4 in the rocket’s frame?",
      answer: {
        kind: "number",
        symbol: "cΔt′",
        quantity: "time",
        value: () => ctIn(rocket, labAt),
        mistakes: [
          { value: () => LAB, message: "That’s the lab clock’s own reading. The rocket says more time passes." },
          { value: () => LAB / gamma, message: "You’ve divided by γ. The lab clock is moving in the rocket’s frame, so it runs slow." },
        ],
      },
      hints: [
        <>
          <i>ct′</i> = γ(<i>ct</i> − β<i>x</i>), with <i>x</i> = 0. Or set <b>Time in</b> to the rocket and measure.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              <i>ct′</i> = {f(gamma, 3)} × (4 − 0) = {f(ctIn(rocket, labAt))}. The rocket says the lab clock runs slow, just
              as S says the rocket’s does.
            </>
          ),
          apply: (act) => {
            act.setObserver("rocket");
            showMeasurement(act, { kind: "event", id: "o" }, { kind: "event", id: "lab" });
          },
        },
      ],
    },
    {
      prompt: "Both frames say the other’s clock runs slow. Can both be right?",
      answer: {
        kind: "choice",
        options: [
          {
            label: "Yes: they disagree on which events happen at the same time",
            correct: true,
            why: (
              <>
                Correct. Each compares one clock with two of its own, using its own “now”. In the rocket’s frame, Lab clock 4
                happens at <i>ct′</i> = {f(coordsIn(rocket, labAt).ct)}, not 4.
              </>
            ),
          },
          { label: "No: one of them must be moving really", why: "Not quite. No inertial frame is special, so neither is really moving." },
          { label: "No: the effect only shows on the way back", why: "Not quite. Each frame measures the other’s clock slow while it moves at a constant velocity." },
        ],
      },
    },
  ],
  takeaway: (
    <>
      The proper time Δ<i>t</i>₀ is read by a clock present at both events. Any frame it moves through measures a longer
      time, Δ<i>t</i> = γΔ<i>t</i>₀, and each frame says the other’s clocks run slow.
    </>
  ),
});
