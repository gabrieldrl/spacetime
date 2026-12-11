import type { World } from "@/engine";
import { defineLesson, newWorld, type Verdict } from "@/learn";
import { event, f, showMeasurement } from "../build";
import { addedEvents, addedFrames, eventNear, restLinesInS, worldlineX0 } from "../checks";

// Reference frames: events as points (x, ct), worldlines of things at rest
// and moving, and a frame as the worldline of something at rest in it.

const P = { x: 1, ct: 0 };
const Q = { x: 4, ct: 5 };
const cartBeta = (Q.x - P.x) / (Q.ct - P.ct);

function checkEvent(world: World): Verdict {
  if (eventNear(world, { x: 3, ct: 2 })) return { correct: true, message: "Correct: that event is at x = 3, ct = 2." };
  const mine = addedEvents(world);
  if (!mine.length) return { correct: false, message: "Add an event first, with Add an event in the toolbar." };
  const { at } = mine[mine.length - 1];
  return {
    correct: false,
    message: `Your event is at x = ${f(at.x)}, ct = ${f(at.ct)}. Move it to x = 3, ct = 2: select it and type its coordinates under In S.`,
  };
}

function checkLampWorldline(world: World): Verdict {
  const lines = restLinesInS(world);
  if (lines.some((l) => Math.abs(l.x + 2) < 0.08)) {
    return { correct: true, message: "Correct: the lamp is at x = −2 at every time, so its worldline is upright." };
  }
  if (lines.length) {
    return { correct: false, message: `Your upright line is at x = ${f(lines[0].x)}. The lamp is at x = −2.` };
  }
  return {
    correct: false,
    message: "Draw a line through an event at x = −2, parallel to S’s ct axis.",
  };
}

function checkCartFrame(world: World): Verdict {
  const frames = addedFrames(world);
  if (!frames.length) return { correct: false, message: "Add a frame of reference first." };
  const right = frames.find((fr) => Math.abs(fr.beta - cartBeta) < 0.01 && Math.abs(worldlineX0(fr) - P.x) < 0.08);
  if (right) return { correct: true, message: "Correct: the frame’s ct′ axis runs through P and Q, so the cart is at rest in it." };
  const fr = frames[frames.length - 1];
  if (Math.abs(fr.beta - cartBeta) >= 0.01) {
    return { correct: false, message: `Your frame moves at ${f(fr.beta)}c. The cart moves at ${f(cartBeta)}c.` };
  }
  return { correct: false, message: "Your frame has the cart’s speed, but its ct′ axis doesn’t go through P. Set its origin to P." };
}

export const eventsAndWorldlines = defineLesson({
  id: "events-and-worldlines",
  title: "Events and worldlines",
  world: {},
  steps: [
    {
      body: (
        <>
          <p>
            A frame of reference is a set of rulers and clocks that says where and when things happen. An event, such as
            a flash or a collision, happens at one place and one time, so in a frame it has a position <i>x</i> and a
            time <i>t</i>.
          </p>
          <p>
            The diagram draws frame S with square axes: <i>x</i> across, and <i>ct</i> up. <i>ct</i> is the time
            multiplied by the speed of light, so both axes are in the same units and light travels at 45°.
          </p>
        </>
      ),
    },
    {
      prompt: (
        <>
          Add an event at <i>x</i> = 3, <i>ct</i> = 2.
        </>
      ),
      answer: { kind: "construct", check: checkEvent },
      hints: [
        <>
          Choose <b>Add an event</b> in the toolbar and click near (3, 2).
        </>,
        <>
          Select the event, then type its coordinates under <b>In S</b> in the inspector.
        </>,
      ],
      solution: [
        {
          text: "Place an event at x = 3, ct = 2.",
          apply: (act) => act.select({ kind: "event", id: act.placeEvent({ type: "free", at: { x: 3, ct: 2 } }, { id: "sol-e" }) }),
        },
      ],
    },
    {
      body: (
        <>
          An object’s worldline is its path through spacetime: every event in its life. Something that stays in one place
          in S is at the same <i>x</i> at every time, so its worldline is upright.
        </>
      ),
      prompt: (
        <>
          A lamp sits still at <i>x</i> = −2. Draw its worldline.
        </>
      ),
      answer: { kind: "construct", check: checkLampWorldline },
      hints: [
        <>Add an event anywhere at x = −2, for any time.</>,
        <>
          Then choose <b>Add a line through an event</b> and click that event. A new line is parallel to S’s <i>ct</i> axis
          to start with.
        </>,
      ],
      solution: [
        {
          text: "Add an event at x = −2. Any time will do.",
          apply: (act) => act.placeEvent({ type: "free", at: { x: -2, ct: 0 } }, { id: "sol-lamp", name: "Lamp" }),
        },
        {
          text: "Draw a line through it parallel to S’s ct axis: the lamp is at x = −2 at every time.",
          apply: (act) => act.select({ kind: "line", id: act.drawLine("sol-lamp", { id: "sol-lamp-line", name: "Lamp’s worldline" }) }),
        },
      ],
    },
    {
      world: newWorld({ scene: { events: [event("p", 1, P, "P"), event("q", 2, Q, "Q")] } }),
      body: (
        <>
          Something moving is at a different <i>x</i> at each time, so its worldline leans. Its speed is Δ<i>x</i>/Δ
          <i>t</i>, so as a fraction of <i>c</i> it’s Δ<i>x</i>/<i>c</i>Δ<i>t</i>: the more the worldline leans, the faster
          it goes. Light, at 45°, is as far as it can lean.
        </>
      ),
      prompt: "A cart passes event P, then event Q. How fast is it moving in S?",
      answer: {
        kind: "number",
        symbol: "v",
        quantity: "speed",
        value: () => cartBeta,
        mistakes: [
          { value: () => 1 / cartBeta, message: "That’s cΔt/Δx. Put the distance on top: v/c = Δx/cΔt." },
          { value: () => Q.x - P.x, message: "That’s how far the cart goes, Δx. Divide by the time it takes, cΔt." },
        ],
      },
      hints: [
        <>
          Use <b>Measure between events or frames</b> on P and Q to read Δ<i>x</i> and <i>c</i>Δ<i>t</i>.
        </>,
      ],
      solution: [
        {
          text: "Measure between P and Q.",
          apply: (act) => showMeasurement(act, { kind: "event", id: "p" }, { kind: "event", id: "q" }),
        },
        {
          text: (
            <>
              Δ<i>x</i> = {Q.x - P.x} and <i>c</i>Δ<i>t</i> = {Q.ct - P.ct}, so <i>v</i>/<i>c</i> = {Q.x - P.x}/
              {Q.ct - P.ct} = {f(cartBeta)}.
            </>
          ),
        },
      ],
    },
    {
      body: (
        <>
          A frame moving with the cart has the cart at rest at its origin, so the cart’s worldline is that frame’s time
          axis, <i>ct′</i>.
        </>
      ),
      prompt: "Add a frame of reference that moves with the cart: its ct′ axis should run through P and Q.",
      answer: { kind: "construct", check: checkCartFrame },
      hints: [
        <>
          Choose <b>Add a frame of reference</b> and click anywhere.
        </>,
        <>
          In its inspector, set its velocity to {f(cartBeta)} and its origin to P, at <i>x</i> = {P.x}, <i>ct</i> = {P.ct}.
        </>,
      ],
      solution: [
        {
          text: `Add a frame with its origin at P, moving at ${f(cartBeta)}c: its ct′ axis is the cart’s worldline.`,
          apply: (act) => {
            const id = act.placeFrame(P, "sol-cart");
            act.updateFrame(id, { beta: cartBeta, name: "Cart" });
            act.select({ kind: "frame", id });
          },
        },
      ],
    },
  ],
  takeaway: (
    <>
      An event is a point (<i>x</i>, <i>ct</i>). A worldline is a line of events: upright for something at rest, leaning by
      Δ<i>x</i>/<i>c</i>Δ<i>t</i> = <i>v</i>/<i>c</i> for something moving. A frame’s <i>ct′</i> axis is the worldline of
      whatever is at rest at its origin.
    </>
  ),
});
