import { defineProblem } from "@/learn";
import { f, frame, g, showMeasurement } from "../build";

// A ship that’s 8 ls long in S, at 0.6c. How long in its own frame?

const tail = frame("tail", 1, 0.6, { x: 0, ct: 0 }, "Tail");
const nose = frame("nose", 2, 0.6, { x: 8, ct: 0 }, "Nose");
const lengthInS = nose.origin.x - tail.origin.x;
const properLength5 = () => g(0.6) * lengthInS;

export const shipLength = defineProblem({
  id: "ship-length",
  title: "How long is the ship?",
  intro: (
    <>
      <p>
        A ship moves at 0.6<i>c</i>. Its tail and nose are drawn as two frames moving together, <b>Tail</b> and{" "}
        <b>Nose</b>.
      </p>
      <p>In S, at any moment, the ship is 8 light-seconds long.</p>
    </>
  ),
  steps: [
    {
      marks: 2,
      prompt: "How long is the ship in its own frame?",
      answer: {
        kind: "number",
        symbol: "L₀",
        quantity: "length",
        value: properLength5,
        mistakes: [
          { value: () => lengthInS, message: "That’s its length in S, where it’s moving. In its own frame it’s longer." },
          {
            value: () => lengthInS / g(0.6),
            message: "You’ve divided by γ. A moving ship is shortest in the frame it moves through, so its own length is longer.",
          },
        ],
      },
      hints: [
        <>
              Measure from Tail to Nose. Then set <b>Time in</b> to Tail: in its frame the ship’s at rest.
            </>,
        <>
          <i>L</i> = <i>L</i>₀/γ, and γ = {f(g(0.6), 3)} at 0.6<i>c</i>.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              Measure between Tail and Nose with time in S: Δ<i>x</i> = {f(lengthInS)} ls, both ends at the same moment in S.
            </>
          ),
          apply: (act) => {
            act.setObserver("s");
            showMeasurement(act, { kind: "frame", id: "tail" }, { kind: "frame", id: "nose" });
          },
        },
        {
          text: (
            <>
              Set <b>Time in</b> to Tail. The ends are now at rest, and the measurement reads Δ<i>x′</i> ={" "}
              {f(properLength5())} ls: the proper length.
            </>
          ),
          apply: (act) => act.setObserver("tail"),
        },
        {
          text: (
            <>
              Or work it out: <i>L</i>₀ = γ<i>L</i> = {f(g(0.6), 3)} × {f(lengthInS)} = {f(properLength5())} ls.
            </>
          ),
        },
      ],
    },
  ],
  takeaway: (
    <>
      An object is longest in its own frame. A frame it moves through marks both ends at the same moment in its own time,
      and measures it shorter by γ.
    </>
  ),
  world: { scene: { frames: [tail, nose] }, settings: { units: "ls" } },
});

