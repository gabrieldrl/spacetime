"use client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { useWorld } from "@/hooks/use-world";
import {
  inWorldUnits,
  type Answer,
  type ChoiceAnswer,
  type ExplainAnswer,
  type NumberField,
  type Response,
} from "@/learn";
import { PrimaryButton } from "./controls";

/** The way to answer a step: number fields, options, a button that checks the diagram, a written answer to mark, or Continue. */
export function AnswerInput({
  answer,
  done = false,
  onAnswer,
}: {
  answer?: Answer;
  /** Whether the step's done, so a marked written answer can't be marked again. */
  done?: boolean;
  onAnswer: (response: Response) => void;
}) {
  if (!answer) return <PrimaryButton onClick={() => onAnswer({ kind: "continue" })}>Continue</PrimaryButton>;
  switch (answer.kind) {
    case "number":
      return <NumbersInput fields={[answer]} onSubmit={([text]) => onAnswer({ kind: "number", text })} />;
    case "numbers":
      return <NumbersInput fields={answer.fields} onSubmit={(texts) => onAnswer({ kind: "numbers", texts })} />;
    case "choice":
      return <ChoiceInput answer={answer} onAnswer={onAnswer} />;
    case "construct":
      return <PrimaryButton onClick={() => onAnswer({ kind: "construct" })}>Check my diagram</PrimaryButton>;
    case "explain":
      return <ExplainInput answer={answer} done={done} onAnswer={onAnswer} />;
  }
}

/** One field per number, each labelled with its symbol and unit, checked together. */
function NumbersInput({ fields, onSubmit }: { fields: NumberField[]; onSubmit: (texts: string[]) => void }) {
  const [texts, setTexts] = useState(() => fields.map(() => ""));
  const world = useWorld();
  return (
    <form
      className="space-y-2"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(texts);
      }}
    >
      {fields.map((field, i) => {
        const { unit } = inWorldUnits(field, world, 0);
        return (
          <label
            key={field.symbol}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-black/5 px-2.5 focus-ring-within dark:bg-white/10"
          >
            <span className="shrink-0 whitespace-nowrap text-muted italic">{field.symbol} =</span>
            <input
              aria-label={`Your answer for ${field.symbol}`}
              inputMode="decimal"
              value={texts[i]}
              onChange={(event) => setTexts((all) => all.map((t, j) => (j === i ? event.target.value : t)))}
              className="w-full min-w-0 bg-transparent text-right font-medium text-neutral-900 tabular-nums outline-none dark:text-white"
            />
            {unit && <span className="shrink-0 whitespace-nowrap text-muted">{unit}</span>}
          </label>
        );
      })}
      <PrimaryButton type="submit">Check</PrimaryButton>
    </form>
  );
}

function ChoiceInput({ answer, onAnswer }: { answer: ChoiceAnswer; onAnswer: (response: Response) => void }) {
  const [chosen, setChosen] = useState<number | null>(null);
  return (
    <form
      className="space-y-2"
      onSubmit={(event) => {
        event.preventDefault();
        onAnswer({ kind: "choice", index: chosen });
      }}
    >
      <fieldset className="space-y-1">
        <legend className="sr-only">Your answer</legend>
        {answer.options.map((option, i) => (
          <label
            key={i}
            className={`flex cursor-pointer items-start gap-2.5 rounded-lg px-2.5 py-2 transition-colors ${
              chosen === i ? "bg-black/5 dark:bg-white/10" : "hover:bg-black/[0.03] dark:hover:bg-white/5"
            }`}
          >
            <input
              type="radio"
              name="choice"
              checked={chosen === i}
              onChange={() => setChosen(i)}
              className="mt-1 accent-neutral-900 dark:accent-white"
            />
            <span>{option.label}</span>
          </label>
        ))}
      </fieldset>
      <PrimaryButton type="submit">Check</PrimaryButton>
    </form>
  );
}

/**
 * A written answer: write it, then see the markscheme's points and tick the
 * ones your answer makes. What you write stays here; only the ticks count.
 */
function ExplainInput({
  answer,
  done,
  onAnswer,
}: {
  answer: ExplainAnswer;
  done: boolean;
  onAnswer: (response: Response) => void;
}) {
  const [text, setText] = useState("");
  const [marking, setMarking] = useState(false);
  const [ticked, setTicked] = useState<boolean[]>(() => answer.points.map(() => false));
  return (
    <div className="space-y-3">
      <textarea
        aria-label="Your answer"
        value={text}
        onChange={(event) => setText(event.target.value)}
        readOnly={marking}
        rows={4}
        placeholder="Write your answer"
        className="focus-ring block w-full resize-y rounded-lg bg-black/5 px-2.5 py-2 text-neutral-900 placeholder:text-muted dark:bg-white/10 dark:text-white"
      />
      {!marking && !done ? (
        <PrimaryButton onClick={() => setMarking(true)}>Mark it</PrimaryButton>
      ) : (
        <fieldset className="animate-enter space-y-2">
          <legend className="mb-2 font-medium text-neutral-900 dark:text-white">
            Tick each point your answer makes
          </legend>
          {answer.points.map((point, i) => (
            <label key={i} className="flex cursor-pointer items-start gap-2.5">
              <Checkbox
                className="mt-0.5"
                disabled={done}
                checked={ticked[i]}
                onChange={(event) => setTicked((all) => all.map((t, j) => (j === i ? event.target.checked : t)))}
              />
              <span>{point}</span>
            </label>
          ))}
          {!done && (
            <PrimaryButton className="mt-1" onClick={() => onAnswer({ kind: "explain", ticked: ticked.filter(Boolean).length })}>
              Done
            </PrimaryButton>
          )}
        </fieldset>
      )}
    </div>
  );
}
