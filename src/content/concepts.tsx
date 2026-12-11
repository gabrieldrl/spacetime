import type { ReactNode } from "react";

/** The ideas a readout can explain, each in a few sentences. */
export const CONCEPTS = {
  gamma: {
    title: "The Lorentz factor",
    body: (
      <>
        γ = 1/√(1 − <i>v</i>²/<i>c</i>²) says how much a moving frame’s clocks and lengths differ from yours. It’s 1 at
        rest, 1.25 at 0.6<i>c</i>, and grows without limit as <i>v</i> nears <i>c</i>. It’s why a moving frame’s unit
        ticks are spaced further apart on the diagram.
      </>
    ),
  },
  interval: {
    title: "The spacetime interval",
    body: (
      <>
        (Δ<i>s</i>)² = (<i>c</i>Δ<i>t</i>)² − Δ<i>x</i>². Frames disagree on Δ<i>x</i> and <i>c</i>Δ<i>t</i>, but every
        frame works out the same (Δ<i>s</i>)² for the same two events. Positive means timelike: a clock can be at both,
        and one can cause the other. Negative means spacelike: some frame sees them at the same time. Zero means a light
        signal links them.
      </>
    ),
  },
  simultaneity: {
    title: "The relativity of simultaneity",
    body: (
      <>
        A frame’s “now” is a line parallel to its <i>x</i> axis. A moving frame’s is tilted, so two events at the same
        time in one frame can be at different times in another. Frames only disagree on the order of spacelike events,
        so a cause comes before its effect in every frame.
      </>
    ),
  },
  properTime: {
    title: "Proper time",
    body: (
      <>
        Proper time is what a clock shows when it’s at both events. It’s the shortest time any frame measures between
        them: every other frame sees that clock moving, and measures γ times longer. That’s time dilation, <i>c</i>Δ
        <i>t</i> = γ<i>c</i>Δ<i>t</i>₀.
      </>
    ),
  },
  properLength: {
    title: "Proper length",
    body: (
      <>
        Proper length is an object’s length in its own frame, where it’s at rest. A frame it moves through measures it
        shorter along the motion, <i>L</i> = <i>L</i>₀/γ. That frame marks both ends at the same moment in its own time,
        which isn’t the same moment for the object.
      </>
    ),
  },
} satisfies Record<string, { title: string; body: ReactNode }>;

export type Concept = keyof typeof CONCEPTS;
