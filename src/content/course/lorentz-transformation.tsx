import { fromFrame } from "@/lib/lorentz";
import { changeWorld, defineLesson, newWorld } from "@/learn";
import { coordsIn, event, f, frame, g, sr } from "../build";

// The Lorentz transformation: γ, an event's coordinates in a moving frame,
// and back again.

const rocket = frame("rocket", 1, 0.6, { x: 0, ct: 0 }, "Rocket");
const gamma = g(rocket.beta);
const E = { x: 5, ct: 7 };
const F = { x: -3, ct: 2 };
const lampInRocket = { x: 2, ct: 4 };
const lampInS = () => sr(() => fromFrame(rocket, lampInRocket));

const forgotGamma = (at: { x: number; ct: number }) => ({
  x: at.x - rocket.beta * at.ct,
  ct: at.ct - rocket.beta * at.x,
});

export const lorentzTransformation = defineLesson({
  id: "lorentz-transformation",
  title: "The Lorentz transformation",
  world: { scene: { frames: [rocket], events: [event("e", 1, E, "E")] } },
  steps: [
    {
      body: (
        <>
          <p>
            Keeping light at <i>c</i> in every frame gives the Lorentz transformation. For a frame S′ moving at <i>v</i>,
            in diagram units:
          </p>
          <p className="equation">
            x′ = γ(x − (v/c)ct), &nbsp; ct′ = γ(ct − (v/c)x)
          </p>
          <p>
            where γ = 1/√(1 − <i>v</i>²/<i>c</i>²) is the Lorentz factor. At everyday speeds γ is 1 and the second term
            of <i>ct′</i> is tiny, so it becomes Galileo’s transformation.
          </p>
        </>
      ),
      prompt: "The rocket moves at 0.6c. What is its Lorentz factor γ?",
      answer: {
        kind: "number",
        symbol: "γ",
        quantity: "number",
        value: () => gamma,
        mistakes: [
          { value: () => 1 / gamma, message: "That’s 1/γ, which is √(1 − v²/c²). Take one over it." },
          { value: () => gamma * gamma, message: "That’s γ². Take the square root: γ = 1/√(1 − v²/c²)." },
          { value: () => 1 / (1 - rocket.beta), message: "Square v/c first: γ = 1/√(1 − 0.6²)." },
        ],
      },
      hints: [<>γ = 1/√(1 − 0.6²) = 1/√0.64.</>],
      solution: [
        {
          text: (
            <>
              γ = 1/√(1 − 0.6²) = 1/√0.64 = 1/0.8 = {f(gamma, 3)}.
            </>
          ),
          apply: (act) => act.select({ kind: "frame", id: "rocket" }),
        },
      ],
    },
    {
      prompt: "Where and when is event E in the rocket’s frame?",
      answer: {
        kind: "numbers",
        fields: [
          {
            symbol: "x′",
            quantity: "length",
            value: () => coordsIn(rocket, E).x,
            mistakes: [{ value: () => forgotGamma(E).x, message: "That’s x − vt without γ. Multiply by γ." }],
          },
          {
            symbol: "ct′",
            quantity: "time",
            value: () => coordsIn(rocket, E).ct,
            mistakes: [
              { value: () => E.ct, message: "That’s ct in S, as Galileo would have it. Use ct′ = γ(ct − (v/c)x)." },
              { value: () => forgotGamma(E).ct, message: "That’s ct − (v/c)x without γ. Multiply by γ." },
            ],
          },
        ],
      },
      hints: [
        <>
          <i>x′</i> = {f(gamma, 3)} × ({E.x} − 0.6 × {E.ct}).
        </>,
        <>
          Check it on the diagram: select E and read its coordinates under <b>In S′</b>.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              <i>x′</i> = {f(gamma, 3)} × ({E.x} − 0.6 × {E.ct}) = {f(gamma, 3)} × {f(forgotGamma(E).x)} ={" "}
              {f(coordsIn(rocket, E).x)}.
            </>
          ),
        },
        {
          text: (
            <>
              <i>ct′</i> = {f(gamma, 3)} × ({E.ct} − 0.6 × {E.x}) = {f(gamma, 3)} × {f(forgotGamma(E).ct)} ={" "}
              {f(coordsIn(rocket, E).ct)}.
            </>
          ),
          apply: (act) => act.select({ kind: "event", id: "e" }),
        },
      ],
    },
    {
      world: changeWorld((act) => act.placeEvent({ type: "free", at: F }, { id: "f", name: "F" })),
      prompt: "Event F has appeared. Where and when is it in the rocket’s frame?",
      answer: {
        kind: "numbers",
        fields: [
          {
            symbol: "x′",
            quantity: "length",
            value: () => coordsIn(rocket, F).x,
            mistakes: [{ value: () => forgotGamma(F).x, message: "Multiply by γ." }],
          },
          {
            symbol: "ct′",
            quantity: "time",
            value: () => coordsIn(rocket, F).ct,
            mistakes: [{ value: () => gamma * (F.ct + rocket.beta * F.x), message: "Watch the sign: x is negative, so −(v/c)x adds." }],
          },
        ],
      },
      hints: [<>x is negative: −(v/c)x = −0.6 × (−3) = +1.8.</>],
      solution: [
        {
          text: (
            <>
              <i>x′</i> = {f(gamma, 3)} × ({F.x} − 0.6 × {F.ct}) = {f(coordsIn(rocket, F).x)}, and <i>ct′</i> ={" "}
              {f(gamma, 3)} × ({F.ct} + 0.6 × 3) = {f(coordsIn(rocket, F).ct)}.
            </>
          ),
          apply: (act) => act.select({ kind: "event", id: "f" }),
        },
      ],
    },
    {
      world: newWorld({ scene: { frames: [rocket] } }),
      body: (
        <>
          <p>
            To go back from the rocket’s frame to S, swap the primes and the sign of <i>v</i>: S moves at −<i>v</i> in
            the rocket’s frame.
          </p>
          <p className="equation">x = γ(x′ + (v/c)ct′), &nbsp; ct = γ(ct′ + (v/c)x′)</p>
        </>
      ),
      prompt: (
        <>
          A lamp on the rocket flashes at <i>x′</i> = {lampInRocket.x}, <i>ct′</i> = {lampInRocket.ct}. Where and when is
          that in S?
        </>
      ),
      answer: {
        kind: "numbers",
        fields: [
          {
            symbol: "x",
            quantity: "length",
            value: () => lampInS().x,
            mistakes: [
              { value: () => gamma * (lampInRocket.x - rocket.beta * lampInRocket.ct), message: "Going back to S, add: S moves at −v in the rocket’s frame." },
            ],
          },
          {
            symbol: "ct",
            quantity: "time",
            value: () => lampInS().ct,
            mistakes: [
              { value: () => gamma * (lampInRocket.ct - rocket.beta * lampInRocket.x), message: "Going back to S, add: S moves at −v in the rocket’s frame." },
            ],
          },
        ],
      },
      hints: [
        <>
          Check it: add an event, select it, and type its coordinates under <b>In S′</b>. Its coordinates in S update.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              <i>x</i> = {f(gamma, 3)} × ({lampInRocket.x} + 0.6 × {lampInRocket.ct}) = {f(lampInS().x)}, and <i>ct</i> ={" "}
              {f(gamma, 3)} × ({lampInRocket.ct} + 0.6 × {lampInRocket.x}) = {f(lampInS().ct)}.
            </>
          ),
          apply: (act) => act.select({ kind: "event", id: act.placeEvent({ type: "free", at: lampInS() }, { id: "sol-lamp", name: "Lamp" }) }),
        },
      ],
    },
  ],
  takeaway: (
    <>
      The Lorentz transformation, <i>x′</i> = γ(<i>x</i> − <i>vt</i>) and <i>t′</i> = γ(<i>t</i> − <i>vx</i>/<i>c</i>²), keeps
      light at <i>c</i> in every frame. Going the other way, change the sign of <i>v</i>.
    </>
  ),
});
