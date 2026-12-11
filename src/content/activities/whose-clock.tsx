import { defineProblem } from "@/learn";
import { ctIn, event, f, frame, g, showMeasurement } from "../build";

// Two ships each say the other’s clock runs slow.

const shipB = frame("b", 1, 0.6, { x: 0, ct: 0 }, "Ship B");
const pAt = { x: 0, ct: 5 };
const qAt = { x: shipB.beta * 5 * g(0.6), ct: 5 * g(0.6) };
const p = event("p", 1, pAt, "P");
const q = event("q", 2, qAt, "Q");
// Where B’s "now" through Q meets A’s worldline, x = 0, in S.
const bNowMeetsA = qAt.ct - shipB.beta * qAt.x;

export const whoseClock = defineProblem({
  id: "whose-clock",
  title: "Whose clock is slow?",
  intro: (
    <>
      <p>
        Ship A is at rest in S, at <i>x</i> = 0. Ship B passes it at the origin at 0.6<i>c</i>, and both clocks read 0
        there.
      </p>
      <ul>
        <li>
          <b>P</b>: A’s clock reads 5.
        </li>
        <li>
          <b>Q</b>: B’s clock reads 5.
        </li>
      </ul>
    </>
  ),
  steps: [
    {
      marks: 1,
      prompt: "In ship B’s frame, which happens first?",
      answer: {
        kind: "choice",
        options: [
          {
            label: "P: A’s clock reads 5 first",
            why: (
              <>
                That’s the order in S, A’s own frame. Set <b>Time in</b> to Ship B and look again.
              </>
            ),
          },
          {
            label: "Q: B’s clock reads 5 first",
            correct: true,
            why: (
              <>
                Correct. In B’s frame, P is at <i>ct′</i> = {f(ctIn(shipB, pAt))}, after Q at <i>ct′</i> = 5.00. So B says A’s
                clock runs slow.
              </>
            ),
          },
          {
            label: "Both at once",
            why: (
              <>
                Draw B’s “now” through Q, parallel to B’s <i>x′</i> axis. It meets A’s worldline below P.
              </>
            ),
          },
        ],
      },
      hints: [
        <>
          In S, P is at <i>ct</i> = 5 and Q at <i>ct</i> = {f(qAt.ct)}, so A says B’s clock is slow. B’s frame has its own
          “now”.
        </>,
        <>
          Add a line through Q parallel to Ship B’s <i>x′</i> axis. Where does it meet A’s worldline, the <i>ct</i> axis?
        </>,
      ],
      solution: [
        {
          text: (
            <>
              In S, A’s “now” at P meets B’s worldline where B’s clock reads {f(5 / g(0.6))}. So A says B’s clock is slow.
            </>
          ),
          apply: (act) => act.drawLine("p", { id: "sol-a-now", frameId: "s", axis: "space", name: "A’s now at P" }),
        },
        {
          text: (
            <>
              B’s “now” at Q, parallel to B’s <i>x′</i> axis, meets A’s worldline at <i>ct</i> = {f(bNowMeetsA)}, where A’s
              clock reads {f(bNowMeetsA)}. So B says A’s clock is slow.
            </>
          ),
          apply: (act) => {
            act.drawLine("q", { id: "sol-b-now", frameId: "b", axis: "space", name: "B’s now at Q" });
            act.setObserver("b");
          },
        },
        {
          text: (
            <>
              With numbers: P is at <i>ct′</i> = γ(<i>ct</i> − β<i>x</i>) = {f(g(0.6), 3)} × (5 − 0) = {f(ctIn(shipB, pAt))}{" "}
              in B’s frame, after Q at 5.00. Q happens first.
            </>
          ),
          apply: (act) => {
            showMeasurement(act, { kind: "event", id: "p" }, { kind: "event", id: "q" });
          },
        },
      ],
    },
  ],
  takeaway: (
    <>
      Each ship says the other’s clock runs slow, and both are right. They disagree on which events happen at the same
      time, so they compare different pairs of readings.
    </>
  ),
  world: { scene: { frames: [shipB], events: [p, q] } },
});

