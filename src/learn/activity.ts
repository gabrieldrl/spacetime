import type { ReactNode } from "react";
import type { World, WorldActions, WorldSeed } from "@/engine";

/** What a check says: right or not, and why, in a sentence. */
export type Verdict = { correct: boolean; message: ReactNode };

/**
 * What a typed number measures, which sets its unit: a time or a length in
 * the units the world shows, a speed as a fraction of c, or a plain number
 * such as γ.
 */
export type Quantity = "time" | "length" | "speed" | "number";

/**
 * A number to type in, such as a time or a length. `value` is worked out
 * from the activity's given data, in diagram units; it's compared in the
 * units the world is showing. Within 1% (or 0.02) counts. `mistakes` catch
 * common wrong answers and say what went wrong.
 */
export type NumberAnswer = {
  kind: "number";
  /** What's asked for, as the field's label: "Δt₀". */
  symbol: string;
  quantity: Quantity;
  /**
   * For a `number` in a unit the diagram doesn't show, such as "ns" or "m":
   * shown beside the field and in the verdict. `value` is then in that unit.
   */
  unit?: string;
  value: () => number;
  mistakes?: { value: () => number; message: ReactNode }[];
};

/** One number of several asked for together. */
export type NumberField = Omit<NumberAnswer, "kind">;

/** Several numbers at once, such as an event's coordinates in another frame. All must be right. */
export type NumbersAnswer = { kind: "numbers"; fields: NumberField[] };

/** One right option among a few, each with what it gets right or wrong. */
export type ChoiceAnswer = { kind: "choice"; options: { label: ReactNode; correct?: boolean; why?: ReactNode }[] };

/** Something to build on the diagram, checked by reading the world, so any correct construction counts. */
export type ConstructAnswer = { kind: "construct"; check: (world: World) => Verdict };

/**
 * A written answer, as in an "explain" or "show that" question. It can't be
 * checked for you: you write it, then mark it yourself against the
 * markscheme's points, one mark each.
 */
export type ExplainAnswer = { kind: "explain"; points: ReactNode[] };

export type Answer = NumberAnswer | NumbersAnswer | ChoiceAnswer | ConstructAnswer | ExplainAnswer;

/** A step of a worked solution: what to do or work out and, optionally, what it does to the world. */
export type SolutionStep = { text: ReactNode; apply?: (act: WorldActions) => void };

/**
 * What a step does to the world as you reach it. `new` starts a world of its
 * own from `seed`; earlier steps keep theirs, as you left them. `change` adds
 * to the world you're in, keeping what you've drawn, the first time you reach
 * the step. Without one, a step carries on in the world you're in.
 */
export type WorldChange = { kind: "new"; seed: WorldSeed } | { kind: "change"; apply: (act: WorldActions) => void };

/**
 * One step of an activity: something to read (`body`), something to do or
 * answer (`prompt` and `answer`), hints, and a worked solution. A step with
 * no answer is read, then continued from. A step can be a labelled part of a
 * question, such as "(b)", worth `marks`.
 */
export type Step = {
  label?: string;
  marks?: number;
  world?: WorldChange;
  body?: ReactNode;
  prompt?: ReactNode;
  answer?: Answer;
  hints?: ReactNode[];
  solution?: SolutionStep[];
};

/**
 * Something to learn from: a lesson, which takes you through an idea, or a
 * problem, in parts, as an exam would ask it. `world` is where it starts;
 * its steps can start new worlds or add to the one they're in. `intro` stays
 * above every step, as a problem's stem does.
 */
export type Activity = {
  id: string;
  kind: "problem" | "lesson";
  title: string;
  world: WorldSeed;
  intro?: ReactNode;
  steps: Step[];
  /** What to take away, shown once it's done. */
  takeaway?: ReactNode;
};

/** A world of its own for a step, from `seed`. */
export const newWorld = (seed: WorldSeed): WorldChange => ({ kind: "new", seed });

/** Adds to the world a step's in, the first time it's reached. */
export const changeWorld = (apply: (act: WorldActions) => void): WorldChange => ({ kind: "change", apply });

/** A problem: a stem, and its parts, each asked and marked on its own. */
export function defineProblem(problem: Omit<Activity, "kind">): Activity {
  return { ...problem, kind: "problem" };
}

/** A lesson: steps through an idea, each explained, and checked where it asks something. */
export function defineLesson(lesson: Omit<Activity, "kind">): Activity {
  return { ...lesson, kind: "lesson" };
}

/** The marks an activity is worth: its steps' together. */
export const totalMarks = (activity: Activity) => activity.steps.reduce((sum, step) => sum + (step.marks ?? 0), 0);

/**
 * Which world each step is in, counting from 0 for the activity's own: each
 * step that starts a new world starts the next.
 */
export function stageOf(activity: Activity, step: number) {
  let stage = 0;
  for (let i = 1; i <= step && i < activity.steps.length; i++) if (activity.steps[i].world?.kind === "new") stage++;
  return stage;
}

/** How many worlds an activity has. */
export const stageCount = (activity: Activity) => stageOf(activity, activity.steps.length - 1) + 1;

/** The seed a stage's world starts from. */
export function stageSeed(activity: Activity, stage: number): WorldSeed {
  if (stage === 0) return activity.world;
  const starts = activity.steps.filter((s, i) => i > 0 && s.world?.kind === "new");
  const change = starts[stage - 1]?.world;
  return change?.kind === "new" ? change.seed : activity.world;
}
