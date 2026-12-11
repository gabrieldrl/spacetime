import { defineProblem } from "@/learn";
import { ctIn, event, f, frame, g, positionOf, showMeasurement } from "../build";

// Two lamps flash at once in S. Which first for a rocket?

const rocket1 = frame("rocket", 1, 0.6, { x: 0, ct: 0 }, "Rocket");
const left = event("left", 1, { x: -3, ct: 4 }, "Left");
const right = event("right", 2, { x: 3, ct: 4 }, "Right");
const leftAt = positionOf(left);
const rightAt = positionOf(right);

export const twoLamps = defineProblem({
  id: "two-lamps",
  title: "Two lamps",
  intro: (
    <>
      <p>Two lamps, 6 units apart, flash at the same time in S:</p>
      <ul>
        <li>
          <b>Left</b> at <i>x</i> = −3, <i>ct</i> = 4
        </li>
        <li>
          <b>Right</b> at <i>x</i> = 3, <i>ct</i> = 4
        </li>
      </ul>
      <p>
        A rocket passes the origin heading right at 0.6<i>c</i>.
      </p>
    </>
  ),
  steps: [
    {
      marks: 1,
      prompt: "In the rocket’s frame, which lamp flashes first?",
      answer: {
        kind: "choice",
        options: [
          {
            label: "Left flashes first",
            why: "That’s backwards. Draw the rocket’s “now” through Right: Left is above it, so it’s later.",
          },
          {
            label: "Right flashes first",
            correct: true,
            why: (
              <>
                Correct. For the rocket, Right flashes at <i>ct′</i> = {f(ctIn(rocket1, rightAt))} and Left at{" "}
                <i>ct′</i> = {f(ctIn(rocket1, leftAt))}.
              </>
            ),
          },
          {
            label: "Both at once",
            why: "Only S says that. Each frame has its own “now”, and the rocket’s is tilted, so it can’t pass through both.",
          },
        ],
      },
      hints: [
        <>
          Every event a frame says happens at the same moment lies on a line parallel to that frame’s <i>x</i> axis. The
          rocket’s <i>x′</i> axis is tilted.
        </>,
        <>
          Add a line through Right, parallel to the rocket’s <i>x′</i> axis. Is Left above that line or below it? Or set{" "}
          <b>Time in</b> to the rocket and play time.
        </>,
      ],
      solution: [
        {
          text: (
            <>
              Draw the rocket’s “now” through Right: a line parallel to the rocket’s <i>x′</i> axis.
            </>
          ),
          apply: (act) => act.drawLine("right", { id: "sol-now", frameId: "rocket", axis: "space", name: "Rocket’s now" }),
        },
        {
          text: "Left is above that line, so for the rocket, Left hasn’t flashed yet when Right does. Right flashes first.",
          apply: (act) => {
            showMeasurement(act, { kind: "event", id: "left" }, { kind: "event", id: "right" });
          },
        },
        {
          text: (
            <>
              With numbers: <i>ct′</i> = γ(<i>ct</i> − β<i>x</i>), and γ = {f(g(0.6), 3)} at 0.6<i>c</i>. Right is at{" "}
              <i>ct′</i> = {f(g(0.6), 3)} × (4 − 0.6 × 3) = {f(ctIn(rocket1, rightAt))}, and Left at {f(g(0.6), 3)} × (4 +
              0.6 × 3) = {f(ctIn(rocket1, leftAt))}. Right is {f(ctIn(rocket1, leftAt) - ctIn(rocket1, rightAt))} earlier.
            </>
          ),
          apply: (act) => act.setObserver("rocket"),
        },
      ],
    },
  ],
  takeaway: (
    <>
      Events at the same time in one frame happen at different times in another. The lamp ahead, in the direction the
      rocket’s moving, flashes first for the rocket.
    </>
  ),
  world: { scene: { frames: [rocket1], events: [left, right] } },
});

