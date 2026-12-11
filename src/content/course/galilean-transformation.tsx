import { toFrame, velocityIn } from "@/lib/lorentz";
import { changeWorld, defineLesson, newWorld } from "@/learn";
import { event, f, frame, gal } from "../build";

// Galilean relativity: x′ = x − vt and t′ = t, the same laws in every
// inertial frame, and velocities that add: u′ = u − v.

const train = frame("train", 1, 0.5, { x: 0, ct: 0 }, "Train");
const E = { x: 4, ct: 2 };
const F = { x: -2, ct: 6 };
const inTrain = (at: { x: number; ct: number }) => gal(() => toFrame(train, at));

const probe = frame("probe", 2, 0.8, { x: 0, ct: 0 }, "Probe");
const probeInTrain = () => gal(() => velocityIn(train, probe.beta));
const lightInTrain = () => gal(() => velocityIn(train, 1));

const galilean = { relativity: "galilean" as const };

export const galileanTransformation = defineLesson({
  id: "galilean-transformation",
  title: "The Galilean transformation",
  world: { scene: { frames: [train], events: [event("e", 1, E, "E")] }, settings: galilean },
  steps: [
    {
      body: (
        <>
          <p>
            Before Einstein, Galileo and Newton took time to be the same for everyone: <i>t′</i> = <i>t</i>. A frame S′
            moving at <i>v</i> along <i>x</i> then sees everything shifted back by how far it has gone:
          </p>
          <p className="equation">
            x′ = x − vt, &nbsp; t′ = t
          </p>
          <p>
            The diagram is set to Galilean relativity. The train’s frame moves at 0.5<i>c</i>. Its <i>ct′</i> axis leans
            with the train, but its <i>x′</i> axis lies along S’s: when <i>t</i> = 0, <i>t′</i> = 0 everywhere.
          </p>
        </>
      ),
    },
    {
      prompt: "Where and when is event E in the train’s frame?",
      answer: {
        kind: "numbers",
        fields: [
          {
            symbol: "x′",
            quantity: "length",
            value: () => inTrain(E).x,
            mistakes: [
              { value: () => E.x, message: "That’s x in S. The train has moved on, so E is closer to it: x′ = x − vt." },
              { value: () => E.x + train.beta * E.ct, message: "You’ve added vt. The train moves towards E, so subtract it." },
            ],
          },
          { symbol: "ct′", quantity: "time", value: () => inTrain(E).ct },
        ],
      },
      hints: [
        <>
          In diagram units, <i>vt</i> = (<i>v</i>/<i>c</i>) × <i>ct</i> = 0.5 × {E.ct}.
        </>,
        <>
          Check your answer: select E, and read its coordinates under <b>In S′</b> in the inspector.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              <i>x′</i> = <i>x</i> − <i>vt</i> = {E.x} − 0.5 × {E.ct} = {f(inTrain(E).x)}.
            </>
          ),
        },
        {
          text: (
            <>
              <i>ct′</i> = <i>ct</i> = {f(inTrain(E).ct)}: in Galilean relativity, time is the same in every frame.
            </>
          ),
          apply: (act) => act.select({ kind: "event", id: "e" }),
        },
      ],
    },
    {
      world: changeWorld((act) => act.placeEvent({ type: "free", at: F }, { id: "f", name: "F" })),
      prompt: "Event F has appeared. Where and when is it in the train’s frame?",
      answer: {
        kind: "numbers",
        fields: [
          {
            symbol: "x′",
            quantity: "length",
            value: () => inTrain(F).x,
            mistakes: [{ value: () => F.x + train.beta * F.ct, message: "You’ve added vt. Subtract it: x′ = x − vt." }],
          },
          { symbol: "ct′", quantity: "time", value: () => inTrain(F).ct },
        ],
      },
      hints: [
        <>
          <i>x</i> is negative here: <i>x′</i> = −2 − 0.5 × {F.ct}.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              <i>x′</i> = {F.x} − 0.5 × {F.ct} = {f(inTrain(F).x)}, and <i>ct′</i> = {f(inTrain(F).ct)}.
            </>
          ),
        },
      ],
    },
    {
      body: (
        <>
          <p>An inertial frame is one moving at constant velocity, with no acceleration.</p>
          <p>
            Galileo’s transformation shifts positions and velocities between inertial frames, but not accelerations, so{" "}
            <i>F</i> = <i>ma</i> holds in all of them. That’s Galilean relativity: Newton’s laws are the same in every
            inertial frame.
          </p>
        </>
      ),
      prompt: "Which is true in Galilean relativity?",
      answer: {
        kind: "choice",
        options: [
          {
            label: "Two events at the same time in S are at the same time in every inertial frame.",
            correct: true,
            why: "Correct: t′ = t, so every frame agrees on when things happen.",
          },
          {
            label: "Two events at the same place in S are at the same place in every inertial frame.",
            why: "Not quite. Something at rest in S moves in the train’s frame, so its events are at different x′.",
          },
          {
            label: "A ball’s acceleration depends on which inertial frame measures it.",
            why: "Not quite. Velocities shift by a constant v, so changes in velocity, accelerations, are the same.",
          },
        ],
      },
    },
    {
      world: newWorld({ scene: { frames: [train, probe] }, settings: galilean }),
      body: (
        <>
          <p>
            Velocities shift too. Something moving at <i>u</i> in S moves, in a frame moving at <i>v</i>, at
          </p>
          <p className="equation">u′ = u − v</p>
        </>
      ),
      prompt: "A probe moves at 0.8c in S. How fast is it moving in the train’s frame?",
      answer: {
        kind: "number",
        symbol: "u′",
        quantity: "speed",
        value: probeInTrain,
        mistakes: [{ value: () => probe.beta + train.beta, message: "You’ve added. The train moves the same way as the probe, so subtract." }],
      },
      hints: [<>u′ = u − v, with u = 0.8c and v = 0.5c.</>],
      solution: [
        {
          text: (
            <>
              <i>u′</i> = <i>u</i> − <i>v</i> = 0.8<i>c</i> − 0.5<i>c</i> = {f(probeInTrain())}<i>c</i>.
            </>
          ),
        },
      ],
    },
    {
      prompt: "A pulse of light moves at c in S, the same way. By Galileo’s rule, how fast does it move in the train’s frame?",
      answer: {
        kind: "number",
        symbol: "u′",
        quantity: "speed",
        value: lightInTrain,
        mistakes: [{ value: () => 1, message: "That’s what experiments find, but not Galileo’s rule. Work out u − v." }],
      },
      solution: [
        {
          text: (
            <>
              <i>u′</i> = <i>c</i> − 0.5<i>c</i> = {f(lightInTrain())}<i>c</i>. Galileo says light is slower in the
              train’s frame. The next lesson is about why that’s wrong.
            </>
          ),
        },
      ],
    },
  ],
  takeaway: (
    <>
      Galilean relativity: <i>x′</i> = <i>x</i> − <i>vt</i>, <i>t′</i> = <i>t</i> and <i>u′</i> = <i>u</i> − <i>v</i>. It
      works at everyday speeds, but it says light moves at less than <i>c</i> in a moving frame.
    </>
  ),
});
