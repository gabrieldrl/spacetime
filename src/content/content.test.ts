import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bindActions, createWorld, createWorldStore, type WorldStore } from "@/engine";
import { checkAnswer, inWorldUnits, stageSeed, type NumberField, type Step } from "@/learn";
import { CATALOG } from "./index";

// Walks every activity as someone doing it would: each step's world change,
// then its worked solution, so later steps see what earlier ones built. Each
// answer must accept what its own solution gives.

const typed = (field: NumberField, store: WorldStore, value?: number) =>
  inWorldUnits(field, store.get(), value ?? field.value()).value.toFixed(6);

function checkStep(step: Step, store: WorldStore, where: string) {
  const answer = step.answer;
  if (!answer) return;
  const world = () => store.get();
  switch (answer.kind) {
    case "number":
    case "numbers": {
      const fields = answer.kind === "number" ? [answer] : answer.fields;
      const texts = fields.map((field) => typed(field, store));
      for (const field of fields) assert.ok(Number.isFinite(field.value()), `${where}: ${field.symbol} is a number`);
      const response =
        answer.kind === "number" ? { kind: "number" as const, text: texts[0] } : { kind: "numbers" as const, texts };
      assert.ok(checkAnswer(answer, response, world()).correct, `${where}: the right answer is accepted`);
      fields.forEach((field, i) =>
        field.mistakes?.forEach((mistake, m) => {
          const wrong = texts.map((t, j) => (j === i ? typed(field, store, mistake.value()) : t));
          const result =
            answer.kind === "number"
              ? checkAnswer(answer, { kind: "number", text: wrong[0] }, world())
              : checkAnswer(answer, { kind: "numbers", texts: wrong }, world());
          assert.ok(!result.correct, `${where}: ${field.symbol}'s mistake ${m + 1} isn't the right answer`);
        }),
      );
      break;
    }
    case "choice":
      assert.equal(answer.options.filter((o) => o.correct).length, 1, `${where}: one right option`);
      break;
    case "explain":
      assert.ok(answer.points.length >= (step.marks ?? 0), `${where}: a point for every mark`);
      break;
    case "construct":
      assert.ok(step.solution?.some((s) => s.apply), `${where}: a construction has a solution that builds it`);
      break;
  }
}

describe("Learn's content", () => {
  for (const activity of CATALOG.activities) {
    it(`${activity.title}: every answer accepts its own solution`, () => {
      const stores = [createWorldStore(createWorld(activity.world))];
      activity.steps.forEach((step, i) => {
        const where = `${activity.id} step ${i + 1}`;
        if (i > 0 && step.world?.kind === "new") stores.push(createWorldStore(createWorld(stageSeed(activity, stores.length))));
        const store = stores[stores.length - 1];
        const act = bindActions(store, (() => {
          let n = 0;
          return () => `test-${i}-${n++}`;
        })());
        if (i > 0 && step.world?.kind === "change") step.world.apply(act);
        // A construction isn't there before it's built…
        if (step.answer?.kind !== "construct") checkStep(step, store, where);
        for (const s of step.solution ?? []) s.apply?.(act);
        // …and its own solution builds it.
        if (step.answer?.kind === "construct") {
          checkStep(step, store, where);
          const verdict = step.answer.check(store.get());
          assert.ok(verdict.correct, `${where}: the solution passes the check`);
        }
      });
    });
  }
});
