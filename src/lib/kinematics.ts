/**
 * Which relativity the diagram follows. "special" is Einstein's: the Lorentz
 * transformation, with γ, the relativity of simultaneity, time dilation and
 * length contraction. "galilean" is Newton's and Galileo's: x′ = x − vt and
 * t′ = t, so time is the same in every frame and velocities simply add.
 */
export type Relativity = "special" | "galilean";

let current: Relativity = "special";

/**
 * The relativity the maths in `lib` uses. It's one setting for the whole
 * diagram, set by the app's root as it renders (see `useRelativity`), so the
 * pure functions here needn't each be told.
 */
export const relativity = () => current;

export const isGalilean = () => current === "galilean";

/** Sets the relativity. Only the app's root calls this, as it renders, before anything below it does. */
export function setRelativity(next: Relativity) {
  current = next;
}

/** Works `fn` out in `relativity`, whatever the diagram is set to, such as a problem's answer, which is about special relativity. */
export function within<T>(relativity: Relativity, fn: () => T): T {
  const was = current;
  current = relativity;
  try {
    return fn();
  } finally {
    current = was;
  }
}
