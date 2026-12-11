import type { World } from "@/engine";
import { formatNumber } from "@/lib/format";
import { UNIT_SYSTEMS } from "@/lib/units";
import type { Answer, NumberField, Verdict } from "./activity";

/** What's been answered: typed numbers, a chosen option, a construction to check, marks given to a written answer, or a step read. */
export type Response =
  | { kind: "number"; text: string }
  | { kind: "numbers"; texts: string[] }
  | { kind: "choice"; index: number | null }
  | { kind: "construct" }
  | { kind: "explain"; ticked: number }
  | { kind: "continue" };

/** Whether `response` answers `answer`, on the world as it is now. A step with no answer is done by continuing. */
export function checkAnswer(answer: Answer | undefined, response: Response, world: World): Verdict {
  if (!answer) return { correct: true, message: "" };
  switch (answer.kind) {
    case "number":
      return response.kind === "number" ? checkNumber(answer, response.text, world) : wrongKind;
    case "numbers":
      return response.kind === "numbers" ? checkNumbers(answer.fields, response.texts, world) : wrongKind;
    case "choice": {
      if (response.kind !== "choice") return wrongKind;
      if (response.index === null) return { correct: false, message: "Choose an answer first." };
      const option = answer.options[response.index];
      return { correct: !!option?.correct, message: option?.why ?? (option?.correct ? "Correct." : "Not quite.") };
    }
    case "construct":
      return answer.check(world);
    case "explain": {
      if (response.kind !== "explain") return wrongKind;
      return { correct: true, message: `You ticked ${response.ticked} of the ${answer.points.length} points.` };
    }
  }
}

const wrongKind: Verdict = { correct: false, message: "That isn’t an answer to this step." };

/** A number's unit and value, in the units `world` shows: a speed is in c, and a plain number has no unit. */
export function inWorldUnits(field: NumberField, world: World, value = field.value()) {
  const system = UNIT_SYSTEMS.find((u) => u.id === world.settings.units) ?? UNIT_SYSTEMS[0];
  switch (field.quantity) {
    case "time":
      return { value: value * system.timePerUnit, unit: system.time };
    case "length":
      return { value, unit: system.length };
    case "speed":
      return { value, unit: "c" };
    case "number":
      return { value, unit: field.unit ?? null };
  }
}

/** What's typed as a number, reading a true minus (−) as a hyphen; NaN if it isn't one. */
const parse = (text: string) => (text.trim() === "" ? NaN : Number(text.replace("−", "-")));

const near = (typed: number, target: number) => Math.abs(typed - target) <= Math.max(0.02, Math.abs(target) * 0.01);

const stated = (field: NumberField, world: World) => {
  const { value, unit } = inWorldUnits(field, world);
  return `${field.symbol} = ${formatNumber(value)}${unit === "c" ? "c" : unit ? ` ${unit}` : ""}`;
};

/** Whether `text` is `field`'s value; if not, what went wrong, if it's a known mistake. */
function checkField(field: NumberField, text: string, world: World): Verdict & { typed: boolean } {
  const typed = parse(text);
  if (!Number.isFinite(typed)) return { correct: false, typed: false, message: "" };
  if (near(typed, inWorldUnits(field, world).value)) return { correct: true, typed: true, message: "" };
  const mistake = field.mistakes?.find((m) => near(typed, inWorldUnits(field, world, m.value()).value));
  return { correct: false, typed: true, message: mistake?.message ?? "" };
}

function checkNumber(field: NumberField, text: string, world: World): Verdict {
  const result = checkField(field, text, world);
  if (!result.typed) return { correct: false, message: "Type a number first, such as 4.5." };
  if (result.correct) return { correct: true, message: `Correct: ${stated(field, world)}.` };
  return { correct: false, message: result.message || "Not quite. Check your working and try again." };
}

function checkNumbers(fields: NumberField[], texts: string[], world: World): Verdict {
  const results = fields.map((field, i) => checkField(field, texts[i] ?? "", world));
  const missing = fields.find((_, i) => !results[i].typed);
  if (missing) return { correct: false, message: `Type a number for ${missing.symbol} first.` };
  if (results.every((r) => r.correct)) {
    return { correct: true, message: `Correct: ${fields.map((f) => stated(f, world)).join(", ")}.` };
  }
  const wrong = results.findIndex((r) => !r.correct);
  return {
    correct: false,
    message: results[wrong].message || `Not quite: check ${fields[wrong].symbol}.`,
  };
}
