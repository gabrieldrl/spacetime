import { changeWorld, defineLesson } from "@/learn";
import { event, frame } from "../build";

// The two postulates of special relativity, from where Galileo fails.

const train = frame("train", 1, 0.5, { x: 0, ct: 0 }, "Train");
const flash = event("flash", 1, { x: 0, ct: 0 }, "Flash");

export const twoPostulates = defineLesson({
  id: "two-postulates",
  title: "Einstein’s two postulates",
  world: {
    scene: {
      frames: [train],
      events: [flash],
      lines: [{ id: "pulse", n: 1, through: "flash", frameId: "s", axis: "time", light: "right", visible: true, name: "Light pulse" }],
    },
    settings: { relativity: "galilean" },
  },
  steps: [
    {
      body: (
        <>
          <p>
            A flash at the origin sends a pulse of light along <i>x</i>. The diagram is still in Galilean relativity, where
            the train’s frame measures the pulse at <i>c</i> − 0.5<i>c</i> = 0.5<i>c</i>.
          </p>
          <p>
            Maxwell’s equations give light’s speed as <i>c</i> = 1/√(μ₀ε₀), with no mention of who is measuring it. And
            the Michelson–Morley experiment looked for a change in light’s speed as Earth moves, and found none.
          </p>
        </>
      ),
      prompt: "So what do experiments say the train measures for the pulse’s speed?",
      answer: {
        kind: "choice",
        options: [
          { label: "c, the same as S measures", correct: true, why: "Correct: every inertial frame measures light at c." },
          { label: "0.5c, as Galileo’s rule says", why: "Not quite. That’s Galileo’s rule, which experiments contradict." },
          { label: "1.5c", why: "Not quite. That would be adding the train’s speed, and the train moves the same way as the light." },
        ],
      },
    },
    {
      world: changeWorld((act) => act.setRelativity("special")),
      body: (
        <>
          <p>Einstein built special relativity on two postulates:</p>
          <ol>
            <li>The laws of physics are the same in every inertial frame.</li>
            <li>The speed of light in a vacuum is the same, c, in every inertial frame.</li>
          </ol>
          <p>
            The diagram is now in special relativity. The train’s <i>x′</i> axis has tilted up, by the same angle as
            its <i>ct′</i> axis leans over.
          </p>
        </>
      ),
      prompt: "Where does the light pulse lie between the train’s axes now?",
      answer: {
        kind: "choice",
        options: [
          {
            label: "Exactly halfway between its ct′ and x′ axes",
            correct: true,
            why: "Correct: so it covers equal x′ and ct′, and the train measures it at c too.",
          },
          {
            label: "Closer to its x′ axis",
            why: "Not quite. Look again: the two axes tilt by the same angle, so the pulse stays halfway.",
          },
          {
            label: "Along its ct′ axis",
            why: "Not quite. That would be the light at rest in the train’s frame.",
          },
        ],
      },
    },
    {
      prompt: "State the two postulates of special relativity.",
      marks: 2,
      answer: {
        kind: "explain",
        points: [
          "The laws of physics are the same in all inertial frames of reference.",
          "The speed of light in a vacuum is the same for all inertial observers.",
        ],
      },
    },
    {
      body: (
        <>
          If both frames measure the pulse at <i>c</i>, they can’t both use Galileo’s <i>t′</i> = <i>t</i>. Something else
          has to give: the frames disagree about time and distance. The next lesson finds out how.
        </>
      ),
    },
  ],
  takeaway: (
    <>
      Special relativity rests on two postulates: the laws of physics, and the speed of light, are the same in every
      inertial frame. Keeping light at <i>c</i> for everyone means frames disagree about time and distance.
    </>
  ),
});
