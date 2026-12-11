"use client";

import { ChevronLeft, ChevronRight, Lightbulb } from "lucide-react";
import { isComplete, isStepDone, scoreOf, totalMarks, type Activity } from "@/learn";
import { AnswerInput } from "./answer-inputs";
import { PrimaryButton, TextButton, VerdictLine } from "./controls";
import { useSession, type SessionRun } from "./use-session";

const marksText = (n: number) => `${n} ${n === 1 ? "mark" : "marks"}`;

/**
 * How a stem or a step's text is laid out: its paragraphs spaced apart, lists
 * of given data with bullets (or numbers), and equations, marked
 * `className="equation"`, centred on a line of their own.
 */
const PROSE =
  "space-y-3 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 [&_li]:marker:text-muted [&_.equation]:text-center [&_.equation]:italic";

/**
 * The open activity, step by step: what to read, what to do or answer (checked
 * against the world), hints one at a time, and the worked solution, which
 * can draw itself on the diagram. A problem's stem stays above its parts,
 * each labelled with its marks. It shows the session; `useSession` runs it.
 */
export function ActivityView({
  activity,
  run: sessionRun,
  onComplete,
  onShown,
  onBack,
  onFinish,
  onPrevious,
  onNext,
}: {
  activity: Activity;
  run: SessionRun;
  onComplete: (score: number) => void;
  onShown: () => void;
  onBack: () => void;
  /** Once it's complete: back to the list, leaving its diagrams as they are, unsaved. */
  onFinish: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
}) {
  const run = useSession(activity, sessionRun, { onComplete });
  const { session, step } = run;
  const steps = activity.steps.length;
  const stepDone = isStepDone(session);
  const complete = isComplete(activity, session);
  const hints = step.hints ?? [];
  const solution = step.solution ?? [];
  const lesson = activity.kind === "lesson";
  // Problems are marked; a lesson's few marked steps are practice.
  const marks = lesson ? 0 : totalMarks(activity);

  return (
    <article aria-label={activity.title} className="flex min-h-full flex-col">
      <button
        type="button"
        onClick={onBack}
        className="-ml-1 flex items-center gap-1 self-start text-sm font-medium text-muted hover:text-neutral-900 dark:hover:text-white"
      >
        <ChevronLeft className="size-4" aria-hidden />
        {lesson ? "All lessons" : "All problems"}
      </button>

      <h2 className="mt-5 animate-enter text-lg font-semibold text-balance text-neutral-900 dark:text-white">
        {activity.title}
      </h2>
      {(lesson ? steps > 1 : marks > 0) && (
        <p className="mt-0.5 animate-enter text-xs font-medium text-muted">
          {lesson ? `Step ${session.step + 1} of ${steps}` : marksText(marks)}
        </p>
      )}
      {activity.intro && (
        <div className={`mt-4 animate-enter leading-relaxed [animation-delay:100ms] ${PROSE}`}>{activity.intro}</div>
      )}

      {/* Each step enters as it comes: what it says, then what it asks. */}
      <div key={session.step} className="mt-4 space-y-4 leading-relaxed">
        {step.body && <div className={`animate-enter [animation-delay:100ms] ${PROSE}`}>{step.body}</div>}
        <div className="animate-enter space-y-4 [animation-delay:200ms]">
          {step.prompt && (
            <p className="flex gap-2 font-medium text-neutral-900 dark:text-white">
              {step.label && <span className="shrink-0">{step.label}</span>}
              <span className="flex-1">{step.prompt}</span>
              {step.marks ? <span className="shrink-0 font-normal text-muted tabular-nums">[{step.marks}]</span> : null}
            </p>
          )}
          {!(stepDone && !step.answer) && (
            <AnswerInput key={session.step} answer={step.answer} done={stepDone} onAnswer={run.answer} />
          )}
        </div>

        {/* Always there, so a screen reader hears each verdict, even one that says the same again. */}
        <div role="status" className="empty:hidden">
          {run.verdict && <VerdictLine key={run.checks} verdict={run.verdict} />}
          {stepDone && !run.verdict && step.answer && <VerdictLine verdict={{ correct: true, message: "You’ve done this step." }} />}
        </div>
        {(stepDone && session.step < steps - 1) || session.step > 0 ? (
          <div className="flex items-center gap-4">
            {stepDone && session.step < steps - 1 && (
              <PrimaryButton onClick={run.next}>{lesson ? "Next step" : "Next part"}</PrimaryButton>
            )}
            {session.step > 0 && <TextButton onClick={run.previous}>{lesson ? "Back a step" : "Back a part"}</TextButton>}
          </div>
        ) : null}
        {complete && (activity.takeaway || marks > 0) && (
          <div className="animate-enter space-y-2 rounded-lg bg-black/[0.03] p-3 [animation-delay:100ms] dark:bg-white/5">
            {marks > 0 && (
              <p className="font-medium text-neutral-900 dark:text-white">
                You scored {scoreOf(session)} of {marksText(marks)}.
              </p>
            )}
            {activity.takeaway && <p>{activity.takeaway}</p>}
          </div>
        )}
        {complete && (
          <PrimaryButton className="animate-enter [animation-delay:200ms]" onClick={onFinish}>
            {lesson ? "Complete lesson" : "Complete problem"}
          </PrimaryButton>
        )}

        {hints.slice(0, session.hints).map((hint, i) => (
          <p key={i} className="flex animate-enter gap-2 text-neutral-600 dark:text-neutral-300">
            <Lightbulb className="mt-1 size-3.5 shrink-0 text-amber-500" aria-hidden />
            <span>{hint}</span>
          </p>
        ))}

        {!session.solutionShown && (hints.length > 0 || solution.length > 0) && (
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {session.hints < hints.length && (
              <TextButton onClick={run.hint}>{session.hints === 0 ? "Show a hint" : "Show another hint"}</TextButton>
            )}
            {solution.length > 0 && (
              <TextButton
                onClick={() => {
                  run.showSolution();
                  if (!complete) onShown();
                }}
              >
                {stepDone ? "Show the worked solution" : "Show the solution"}
              </TextButton>
            )}
          </div>
        )}

        {session.solutionShown && solution.length > 0 && (
          <section aria-label="Solution" className="animate-enter space-y-2.5 border-t border-black/5 pt-4 dark:border-white/10">
            <h3 className="font-medium text-neutral-900 dark:text-white">Solution</h3>
            <ol className="list-decimal space-y-2 pl-5 marker:text-muted">
              {solution.map((s, i) => (
                <li key={i}>{s.text}</li>
              ))}
            </ol>
            {solution.some((s) => s.apply) && (
              <PrimaryButton onClick={run.playSolution} disabled={run.playing}>
                {run.playing ? "Drawing it…" : "Draw it on the diagram"}
              </PrimaryButton>
            )}
          </section>
        )}
      </div>

      <nav aria-label={lesson ? "Lessons" : "Problems"} className="mt-auto flex items-center justify-between gap-2 pt-8 text-sm font-medium">
        {onPrevious ? (
          <button type="button" onClick={onPrevious} className="flex items-center gap-1 text-muted hover:text-neutral-900 dark:hover:text-white">
            <ChevronLeft className="size-4" aria-hidden />
            {lesson ? "Previous lesson" : "Previous problem"}
          </button>
        ) : (
          <span />
        )}
        {onNext && (
          <button type="button" onClick={onNext} className="flex items-center gap-1 text-muted hover:text-neutral-900 dark:hover:text-white">
            {lesson ? "Next lesson" : "Next problem"}
            <ChevronRight className="size-4" aria-hidden />
          </button>
        )}
      </nav>
    </article>
  );
}
