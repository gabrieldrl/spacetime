import { useEffect, useRef, useState } from "react";
import { useActions, useWorldStore } from "@/hooks/use-world";
import {
  checkAnswer,
  currentStep,
  isComplete,
  playSolution,
  scoreOf,
  type Activity,
  type Response,
  type Session,
  type SessionEvent,
  type Verdict,
} from "@/learn";

/**
 * Where an activity's session is kept, and how it moves on. The app keeps
 * it, with the activity's worlds, so it lasts through switching tabs and
 * moving between the worlds of its stages.
 */
export type SessionRun = { session: Session; send: (...events: SessionEvent[]) => Session };

/**
 * An activity in progress, bound to the open world: answers are checked
 * against the world as it is, and the solution plays world actions. Calls
 * `onComplete` with the marks earned when every step's done.
 */
export function useSession(activity: Activity, run: SessionRun, { onComplete }: { onComplete: (score: number) => void }) {
  const store = useWorldStore();
  const act = useActions();
  const { session } = run;
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  // How many answers have been checked, so each verdict arrives afresh, even one that says the same again.
  const [checks, setChecks] = useState(0);
  const [playing, setPlaying] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  const send = (...events: SessionEvent[]) => {
    const next = run.send(...events);
    if (events.some((e) => e.type === "next" || e.type === "previous")) {
      setVerdict(null);
      stop.current?.();
      setPlaying(false);
    }
    if (!isComplete(activity, session) && isComplete(activity, next)) onComplete(scoreOf(next));
    return next;
  };

  return {
    session,
    step: currentStep(activity, session),
    verdict,
    checks,
    /** Checks `response` against the world now, and moves the session on if it's right. */
    answer: (response: Response) => {
      const result = checkAnswer(currentStep(activity, session).answer, response, store.get());
      setVerdict(result.message ? result : null);
      setChecks((n) => n + 1);
      // A step that's only read moves straight on.
      if (response.kind === "continue") send({ type: "answered", correct: true }, { type: "next" });
      else {
        const marks = response.kind === "explain" ? response.ticked : undefined;
        send({ type: "answered", correct: result.correct, marks });
      }
    },
    hint: () => send({ type: "hint" }),
    showSolution: () => send({ type: "show-solution" }),
    next: () => send({ type: "next" }),
    previous: () => send({ type: "previous" }),
    /** Whether the solution is drawing itself on the diagram now. */
    playing,
    playSolution: () => {
      stop.current?.();
      setPlaying(true);
      stop.current = playSolution(currentStep(activity, session).solution ?? [], act, {
        onDone: () => setPlaying(false),
      });
    },
  };
}
