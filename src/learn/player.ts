import type { WorldActions } from "@/engine";
import type { SolutionStep } from "./activity";

/** Something that runs a function later and can be told not to: `setTimeout` by default, or a fake in tests. */
export type Timer = { after: (ms: number, fn: () => void) => () => void };

const realTimer: Timer = {
  after: (ms, fn) => {
    const handle = setTimeout(fn, ms);
    return () => clearTimeout(handle);
  },
};

/**
 * Plays a worked solution on the world: each step that does something does
 * it, `delay` ms after the last, so the construction builds in front of
 * you. Calls `onDone` after the last. Returns a function that stops it.
 */
export function playSolution(
  steps: SolutionStep[],
  act: WorldActions,
  { delay = 900, timer = realTimer, onDone }: { delay?: number; timer?: Timer; onDone?: () => void } = {},
) {
  const doing = steps.filter((s) => s.apply);
  const cancels = doing.map((step, i) => timer.after(i * delay, () => step.apply?.(act)));
  cancels.push(timer.after(doing.length * delay, () => onDone?.()));
  return () => cancels.forEach((cancel) => cancel());
}
