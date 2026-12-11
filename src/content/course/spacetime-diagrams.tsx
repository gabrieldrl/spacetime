import type { World } from "@/engine";
import { fromFrame } from "@/lib/lorentz";
import { defineLesson, newWorld, type Verdict } from "@/learn";
import { coordsIn, event, f, frame, sr } from "../build";
import { addedFrames } from "../checks";

// Reading a spacetime diagram: a worldline's angle, tan θ = v/c, a moving
// frame's tilted axes, and an event's coordinates read off them.

const rocket = frame("rocket", 1, 0.5, { x: 0, ct: 0 }, "Rocket");
const degrees = (radians: number) => (radians * 180) / Math.PI;
const theta = degrees(Math.atan(rocket.beta));
const TARGET = 30;

const E = { x: 4, ct: 6 };
const inRocket = coordsIn(rocket, E);
// Where lines through E, parallel to the rocket's axes, cross its other axis.
const onCtAxis = sr(() => fromFrame(rocket, { x: 0, ct: inRocket.ct }));
const onXAxis = sr(() => fromFrame(rocket, { x: inRocket.x, ct: 0 }));

function checkAngle(world: World): Verdict {
  const mine = addedFrames(world, ["rocket"]);
  if (!mine.length) return { correct: false, message: "Add a frame first, with Add a frame in the toolbar." };
  const angles = mine.map((fr) => degrees(Math.atan(Math.abs(fr.beta))));
  if (angles.some((a) => Math.abs(a - TARGET) <= 0.5)) {
    return { correct: true, message: <>Correct: tan 30° = {f(Math.tan((TARGET * Math.PI) / 180), 3)}, so it moves at that fraction of c.</> };
  }
  return {
    correct: false,
    message: <>Your frame’s worldline is at {f(angles[angles.length - 1], 1)}° to the ct axis. Set v/c = tan 30°.</>,
  };
}

const lineThroughE = (axis: "space" | "time") =>
  function check(world: World): Verdict {
    const mine = world.scene.lines.filter((l) => l.visible && !l.light && l.through === "e" && l.frameId === "rocket");
    if (mine.some((l) => l.axis === axis)) {
      return { correct: true, message: `Correct: that line is parallel to the rocket’s ${axis === "space" ? "x′" : "ct′"} axis.` };
    }
    if (mine.length) {
      return {
        correct: false,
        message: `That line is parallel to the rocket’s ${axis === "space" ? "ct′" : "x′"} axis. Make it parallel to its ${axis === "space" ? "x′" : "ct′"} axis.`,
      };
    }
    return { correct: false, message: "Add a line through E, then choose the rocket’s axis to run parallel to." };
  };

export const spacetimeDiagrams = defineLesson({
  id: "spacetime-diagrams",
  title: "Reading spacetime diagrams",
  world: { scene: { frames: [rocket] } },
  steps: [
    {
      body: (
        <>
          <p>
            A spacetime diagram has <i>x</i> across and <i>ct</i> up, in the same units, so light travels at 45°.
          </p>
          <p>
            Something moving at <i>v</i> has a worldline at an angle θ to the <i>ct</i> axis:
          </p>
          <p className="equation">tan θ = v/c</p>
        </>
      ),
      prompt: "The rocket moves at 0.5c. What angle does its worldline make with the ct axis, in degrees?",
      answer: {
        kind: "number",
        symbol: "θ",
        quantity: "number",
        value: () => theta,
        mistakes: [
          { value: () => 90 - theta, message: "That’s the angle with the x axis. Measure from the ct axis." },
          { value: () => 30, message: "That’s the angle whose sine is 0.5. Use tan θ = v/c." },
          { value: () => Math.atan(rocket.beta), message: "That’s in radians. Give it in degrees." },
        ],
      },
      hints: [<>Select the rocket: the inspector shows its angle.</>],
      solution: [{ text: <>θ = tan⁻¹ 0.5 = {f(theta, 1)}°.</>, apply: (act) => act.select({ kind: "frame", id: "rocket" }) }],
    },
    {
      prompt: "The rocket’s x′ axis is tilted too. How?",
      answer: {
        kind: "choice",
        options: [
          {
            label: "Up from the x axis by the same angle θ, towards the light line",
            correct: true,
            why: (
              <>
                Correct. The <i>x′</i> axis is every event at <i>ct′</i> = 0, where <i>ct</i> = (<i>v</i>/<i>c</i>)<i>x</i>.
                So both axes close in on the light line like scissors.
              </>
            ),
          },
          { label: "Down from the x axis by θ", why: "Not quite. Look at the diagram: the x′ axis rises to the right." },
          { label: "It isn’t: only the ct′ axis tilts", why: "Not quite. A moving frame disagrees on “now”, so its x′ axis tilts too." },
        ],
      },
    },
    {
      prompt: "Add a frame whose worldline makes 30° with the ct axis.",
      answer: { kind: "construct", check: checkAngle },
      hints: [
        <>
          v/c = tan 30°. The frame inspector shows a frame’s angle as you change its velocity.
        </>,
      ],
      solution: [
        {
          text: <>v/c = tan 30° = 0.577, so a frame at 0.577c.</>,
          apply: (act) => {
            act.placeFrame({ x: 0, ct: 0 }, "sol-30");
            act.updateFrame("sol-30", { beta: Math.tan((TARGET * Math.PI) / 180), name: "At 30°" });
            act.select({ kind: "frame", id: "sol-30" });
          },
        },
      ],
    },
    {
      world: newWorld({ scene: { frames: [rocket], events: [event("e", 1, E, "E")] } }),
      body: (
        <>
          <p>
            To read an event’s <i>ct′</i>, draw a line through it parallel to the <i>x′</i> axis. It crosses the{" "}
            <i>ct′</i> axis at the event’s <i>ct′</i>. Every event on that line happens at the same time in the rocket’s
            frame.
          </p>
        </>
      ),
      prompt: "Draw a line through E, parallel to the rocket’s x′ axis.",
      answer: { kind: "construct", check: lineThroughE("space") },
      solution: [
        {
          text: <>A line through E, parallel to the rocket’s x′ axis.</>,
          apply: (act) => act.drawLine("e", { id: "sol-now", frameId: "rocket", axis: "space", name: "Rocket’s now at E" }),
        },
      ],
    },
    {
      prompt: "Where does your line cross the rocket’s ct′ axis? Give E’s ct′.",
      answer: {
        kind: "number",
        symbol: "ct′",
        quantity: "time",
        value: () => inRocket.ct,
        mistakes: [{ value: () => E.ct, message: "That’s E’s ct in S. Read where the line meets the ct′ axis." }],
      },
      hints: [
        <>
          Add an event where your line crosses the ct′ axis and select it, or work it out: <i>ct′</i> = γ(<i>ct</i> − β
          <i>x</i>).
        </>,
      ],
      solution: [
        {
          text: (
            <>
              It crosses at <i>ct′</i> = {f(inRocket.ct)}: 1.155 × (6 − 0.5 × 4).
            </>
          ),
          apply: (act) =>
            act.select({ kind: "event", id: act.placeEvent({ type: "free", at: onCtAxis }, { id: "sol-ct", name: "E’s ct′" }) }),
        },
      ],
    },
    {
      prompt: "Now draw a line through E parallel to the rocket’s ct′ axis.",
      answer: { kind: "construct", check: lineThroughE("time") },
      solution: [
        {
          text: <>A line through E, parallel to the rocket’s ct′ axis: the worldline of something at rest in the rocket’s frame.</>,
          apply: (act) => act.drawLine("e", { id: "sol-here", frameId: "rocket", axis: "time", name: "Rocket’s here at E" }),
        },
      ],
    },
    {
      prompt: "Where does it cross the rocket’s x′ axis? Give E’s x′.",
      answer: {
        kind: "number",
        symbol: "x′",
        quantity: "length",
        value: () => inRocket.x,
        mistakes: [{ value: () => E.x, message: "That’s E’s x in S. Read where the line meets the x′ axis." }],
      },
      solution: [
        {
          text: (
            <>
              It crosses at <i>x′</i> = {f(inRocket.x)}: 1.155 × (4 − 0.5 × 6).
            </>
          ),
          apply: (act) =>
            act.select({ kind: "event", id: act.placeEvent({ type: "free", at: onXAxis }, { id: "sol-x", name: "E’s x′" }) }),
        },
      ],
    },
  ],
  takeaway: (
    <>
      A worldline at angle θ to the <i>ct</i> axis moves at <i>v</i> = <i>c</i> tan θ, and that frame’s <i>x′</i> axis
      tilts up by the same θ. Read an event’s coordinates by drawing lines through it parallel to a frame’s axes.
    </>
  ),
});
