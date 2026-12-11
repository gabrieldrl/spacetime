import type { Activity, Step } from "./activity";

/**
 * Where you are in an activity: the step, how many of its hints are showing,
 * whether its solution is, which steps are done, and the marks each earned.
 * Plain data.
 */
export type Session = {
  step: number;
  hints: number;
  solutionShown: boolean;
  done: number[];
  /** Marks earned by step, for the steps that are worth marks. */
  scores: Record<number, number>;
};

export const NEW_SESSION: Session = { step: 0, hints: 0, solutionShown: false, done: [], scores: {} };

/** What can happen in a session. */
export type SessionEvent =
  | { type: "hint" }
  | { type: "show-solution" }
  /**
   * The step was answered (or read, for one with no answer), rightly or not.
   * `marks` is what a self-marked answer gave itself; otherwise a right
   * answer earns the step's marks, unless its solution was shown first.
   */
  | { type: "answered"; correct: boolean; marks?: number }
  | { type: "next" }
  | { type: "previous" };

/** The session after `event`. Moving on needs the step done; moving to a step starts its hints again. */
export function advance(session: Session, event: SessionEvent, activity: Activity): Session {
  const step = activity.steps[session.step];
  switch (event.type) {
    case "hint":
      return { ...session, hints: Math.min(session.hints + 1, step?.hints?.length ?? 0) };
    case "show-solution":
      return { ...session, solutionShown: true };
    case "answered": {
      if (!event.correct || session.done.includes(session.step)) return session;
      const worth = step?.marks ?? 0;
      const earned = session.solutionShown ? 0 : Math.min(event.marks ?? worth, worth);
      return {
        ...session,
        done: [...session.done, session.step],
        scores: worth ? { ...session.scores, [session.step]: earned } : session.scores,
      };
    }
    case "next":
      return session.done.includes(session.step) && session.step < activity.steps.length - 1
        ? { ...session, step: session.step + 1, hints: 0, solutionShown: false }
        : session;
    case "previous":
      return session.step > 0 ? { ...session, step: session.step - 1, hints: 0, solutionShown: false } : session;
  }
}

export const currentStep = (activity: Activity, session: Session): Step => activity.steps[session.step] ?? activity.steps[0];

export const isStepDone = (session: Session) => session.done.includes(session.step);

export const isComplete = (activity: Activity, session: Session) =>
  activity.steps.every((_, i) => session.done.includes(i));

/** The marks earned so far. */
export const scoreOf = (session: Session) => Object.values(session.scores).reduce((sum, marks) => sum + marks, 0);
