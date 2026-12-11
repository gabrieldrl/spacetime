import { velocityIn } from "@/lib/lorentz";
import { changeWorld, defineLesson } from "@/learn";
import { f, frame, sr } from "../build";

// Relativistic velocity addition: u′ = (u − v)/(1 − uv/c²), never past c.

const shipA = frame("ship-a", 1, 0.6, { x: -4, ct: 0 }, "Ship A");
const shipB = frame("ship-b", 2, -0.6, { x: 4, ct: 0 }, "Ship B");
const bInA = () => sr(() => velocityIn(shipA, shipB.beta));
const lightInA = () => sr(() => velocityIn(shipA, 1));

export const velocityAddition = defineLesson({
  id: "velocity-addition",
  title: "Adding velocities near c",
  world: { scene: { frames: [shipA, shipB] } },
  steps: [
    {
      body: (
        <>
          <p>
            Two ships head towards each other, each at 0.6<i>c</i> in S. Galileo would say ship A sees B coming at 1.2
            <i>c</i>, faster than light. The Lorentz transformation gives a different rule for a velocity <i>u</i> in S,
            seen from a frame moving at <i>v</i>:
          </p>
          <p className="equation">u′ = (u − v) / (1 − uv/c²)</p>
        </>
      ),
      prompt: "How fast is ship B moving in ship A’s frame? Give the speed, without a sign.",
      answer: {
        kind: "number",
        symbol: "|u′|",
        quantity: "speed",
        value: () => Math.abs(bInA()),
        mistakes: [
          { value: () => shipA.beta - shipB.beta, message: "That’s Galileo’s answer, faster than light. Divide by 1 − uv/c²." },
          { value: () => bInA(), message: "That’s the velocity: B moves towards −x in A’s frame. Give the speed, without the sign." },
          { value: () => 1.2 / (1 - 0.36), message: "Watch the signs: u = −0.6c and v = +0.6c, so 1 − uv/c² = 1 + 0.36." },
        ],
      },
      hints: [
        <>
          B moves towards −<i>x</i>, so <i>u</i> = −0.6<i>c</i>. A moves towards +<i>x</i>, so <i>v</i> = +0.6<i>c</i>.
        </>,
        <>
          Then <i>u′</i> = (−0.6 − 0.6)/(1 − (−0.6)(0.6)) in units of <i>c</i>.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              <i>u′</i> = (−0.6 − 0.6)/(1 + 0.36) = −1.2/1.36 = {f(bInA(), 3)}<i>c</i>.
            </>
          ),
        },
        {
          text: <>So ship A sees B coming at {f(Math.abs(bInA()), 3)}c: faster than 0.6c, but slower than c.</>,
          apply: (act) => act.setObserver("ship-a"),
        },
      ],
    },
    {
      body: (
        <>
          You can see it on the diagram: choose ship A’s frame under <b>Time in</b> in the time bar, and press play. A
          stays still and B comes towards it, slower than light.
        </>
      ),
    },
    {
      world: changeWorld((act) => {
        const flash = act.placeEvent({ type: "free", at: { x: -4, ct: 0 } }, { id: "flash", name: "Flash" });
        act.drawLine(flash, { id: "pulse", light: "right", name: "Light pulse" });
      }),
      prompt: "Ship A fires a light pulse forwards. It moves at c in S. How fast does it move in A’s frame?",
      answer: {
        kind: "number",
        symbol: "u′",
        quantity: "speed",
        value: lightInA,
        mistakes: [{ value: () => 1 - shipA.beta, message: "That’s Galileo’s u − v. Divide by 1 − uv/c²." }],
      },
      solution: [
        {
          text: (
            <>
              <i>u′</i> = (1 − 0.6)/(1 − 0.6) = {f(lightInA())}: light moves at <i>c</i> in A’s frame too, as the second
              postulate says.
            </>
          ),
        },
      ],
    },
  ],
  takeaway: (
    <>
      Velocities combine as <i>u′</i> = (<i>u</i> − <i>v</i>)/(1 − <i>uv</i>/<i>c</i>²). Below <i>c</i>, the answer stays below{" "}
      <i>c</i>; for light, it’s always <i>c</i>.
    </>
  ),
});
