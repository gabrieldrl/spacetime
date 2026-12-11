import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bindActions, createWorld, createWorldStore, eventAt } from "@/engine";
import {
  advance,
  changeWorld,
  checkAnswer,
  countSolved,
  createCatalog,
  defineLesson,
  defineProblem,
  isComplete,
  NEW_SESSION,
  newWorld,
  playSolution,
  record,
  recordScore,
  scoreOf,
  stageCount,
  stageOf,
  stageSeed,
  totalMarks,
  type SessionEvent,
  type Activity,
  type Session,
  type Timer,
} from "@/learn";

const rocket = defineProblem({
  id: "rocket",
  title: "Rocket",
  world: { settings: { units: "km" } },
  steps: [
    {
      label: "(a)",
      marks: 2,
      answer: {
        kind: "number",
        symbol: "Δt₀",
        quantity: "time",
        value: () => 6,
        mistakes: [{ value: () => 10, message: "That's Earth's time." }],
      },
    },
    { label: "(b)", marks: 3, answer: { kind: "explain", points: ["one", "two", "three", "four"] } },
  ],
});

const lesson = defineLesson({
  id: "lesson",
  title: "Lesson",
  world: {},
  steps: [
    { body: "Read this." },
    {
      prompt: "Put a point at (1, 1).",
      answer: {
        kind: "construct",
        check: (world) => ({
          correct: world.scene.events.some((e) => {
            const at = eventAt(world.scene, e);
            return !!at && at.x === 1 && at.ct === 1;
          }),
          message: "",
        }),
      },
    },
  ],
});

const run = (activity: Activity, ...events: SessionEvent[]): Session =>
  events.reduce((s, e) => advance(s, e, activity), NEW_SESSION);

describe("answers", () => {
  it("checks a number in the units the world shows, and names a known mistake", () => {
    const world = createWorld(rocket.world);
    const answer = rocket.steps[0].answer;
    // 6 diagram units of ct, in µs, with km for length.
    const inMicroseconds = (6 * 1e9) / 299_792_458;
    assert.ok(checkAnswer(answer, { kind: "number", text: inMicroseconds.toFixed(2) }, world).correct);
    assert.ok(!checkAnswer(answer, { kind: "number", text: "6" }, world).correct);
    const diagram = createWorld();
    assert.ok(checkAnswer(answer, { kind: "number", text: "6.05" }, diagram).correct, "within 1%");
    assert.equal(checkAnswer(answer, { kind: "number", text: "10" }, diagram).message, "That's Earth's time.");
    assert.equal(checkAnswer(answer, { kind: "number", text: "" }, diagram).correct, false);
  });

  it("reads a true minus sign, and keeps speeds in c whatever the units", () => {
    const km = createWorld({ settings: { units: "km" } });
    const speed = { kind: "number" as const, symbol: "u′", quantity: "speed" as const, value: () => -0.6 };
    assert.ok(checkAnswer(speed, { kind: "number", text: "−0.6" }, km).correct);
    assert.ok(checkAnswer(speed, { kind: "number", text: "-0.60" }, km).correct);
  });

  it("checks several numbers together, saying which is wrong", () => {
    const world = createWorld();
    const answer = {
      kind: "numbers" as const,
      fields: [
        { symbol: "x′", quantity: "length" as const, value: () => 2 },
        { symbol: "ct′", quantity: "time" as const, value: () => 3, mistakes: [{ value: () => 5, message: "Swapped." }] },
      ],
    };
    assert.ok(checkAnswer(answer, { kind: "numbers", texts: ["2", "3"] }, world).correct);
    assert.equal(checkAnswer(answer, { kind: "numbers", texts: ["2", "5"] }, world).message, "Swapped.");
    assert.match(String(checkAnswer(answer, { kind: "numbers", texts: ["2", ""] }, world).message), /ct′/);
  });

  it("checks a construction by reading the world, however it was built", () => {
    const store = createWorldStore(createWorld());
    const answer = lesson.steps[1].answer;
    assert.ok(!checkAnswer(answer, { kind: "construct" }, store.get()).correct);
    bindActions(store).placeEvent({ type: "free", at: { x: 1, ct: 1 } });
    assert.ok(checkAnswer(answer, { kind: "construct" }, store.get()).correct);
  });
});

describe("sessions", () => {
  it("moves through a lesson only once each step is done", () => {
    let s = NEW_SESSION;
    s = advance(s, { type: "next" }, lesson);
    assert.equal(s.step, 0, "can't skip an unread step");
    s = advance(s, { type: "answered", correct: true }, lesson);
    s = advance(s, { type: "next" }, lesson);
    assert.equal(s.step, 1);
    s = advance(s, { type: "answered", correct: false }, lesson);
    assert.ok(!isComplete(lesson, s));
    s = advance(s, { type: "answered", correct: true }, lesson);
    assert.ok(isComplete(lesson, s));
  });

  it("shows no more hints than the step has", () => {
    const withHints = defineLesson({ id: "h", title: "", world: {}, steps: [{ hints: ["one"] }] });
    const s = run(withHints, { type: "hint" }, { type: "hint" });
    assert.equal(s.hints, 1);
  });

  it("scores a part's marks when it's right, none once its solution's shown, and what a written answer gave itself, up to its marks", () => {
    assert.equal(totalMarks(rocket), 5);
    const fair = run(rocket, { type: "answered", correct: true }, { type: "next" }, { type: "answered", correct: true, marks: 4 });
    assert.deepEqual(fair.scores, { 0: 2, 1: 3 });
    assert.equal(scoreOf(fair), 5);
    const shown = run(rocket, { type: "show-solution" }, { type: "answered", correct: true });
    assert.equal(scoreOf(shown), 0);
    assert.ok(shown.done.includes(0), "still done, so you can go on");
    const again = advance(fair, { type: "answered", correct: true, marks: 0 }, rocket);
    assert.equal(scoreOf(again), 5, "a done part keeps its marks");
  });
});

describe("stages", () => {
  const staged = defineLesson({
    id: "staged",
    title: "",
    world: { settings: { units: "ly" } },
    steps: [
      {},
      { world: changeWorld(() => {}) },
      { world: newWorld({ settings: { units: "km" } }) },
      {},
      { world: newWorld({}) },
    ],
  });

  it("puts each step in the world it's in: the activity's, until a step starts a new one", () => {
    assert.deepEqual(staged.steps.map((_, i) => stageOf(staged, i)), [0, 0, 1, 1, 2]);
    assert.equal(stageCount(staged), 3);
    assert.equal(stageSeed(staged, 0).settings?.units, "ly");
    assert.equal(stageSeed(staged, 1).settings?.units, "km");
    assert.deepEqual(stageSeed(staged, 2), {});
    assert.equal(stageCount(lesson), 1);
  });
});

describe("progress and the catalog", () => {
  it("keeps solved over shown, and your best score", () => {
    const p = record(record({}, "rocket", "solved"), "rocket", "shown");
    assert.equal(p.rocket, "solved");
    assert.equal(countSolved(p, [rocket, lesson]), 1);
    assert.equal(recordScore(recordScore({}, "rocket", 4), "rocket", 2).rocket, 4);
  });

  it("keeps collections apart: numbers and neighbours are within one", () => {
    const extra = defineLesson({ id: "extra", title: "", world: {}, steps: [{}] });
    const catalog = createCatalog([
      { id: "course", title: "Course", groups: [{ title: "A", activities: [lesson] }, { title: "B", activities: [extra] }] },
      { id: "problems", title: "Problems", groups: [{ title: "", activities: [rocket] }] },
    ]);
    assert.equal(catalog.number("extra"), 2);
    assert.equal(catalog.number("rocket"), 1);
    assert.equal(catalog.next("lesson")?.id, "extra");
    assert.equal(catalog.next("extra"), undefined, "doesn't run on into the next collection");
    assert.equal(catalog.collectionOf("rocket")?.id, "problems");
    assert.throws(() => createCatalog([{ id: "x", title: "", groups: [{ title: "", activities: [rocket, rocket] }] }]));
  });
});

describe("solutions", () => {
  it("plays each step's actions on the world in order, then says it's done", () => {
    const queue: { ms: number; fn: () => void }[] = [];
    const timer: Timer = { after: (ms, fn) => (queue.push({ ms, fn }), () => {}) };
    const store = createWorldStore(createWorld());
    let done = false;
    playSolution(
      [
        { text: "", apply: (act) => act.placeEvent({ type: "free", at: { x: 0, ct: 0 } }, { id: "a" }) },
        { text: "No action" },
        { text: "", apply: (act) => act.drawLine("a", { id: "l" }) },
      ],
      bindActions(store),
      { delay: 100, timer, onDone: () => (done = true) },
    );
    assert.deepEqual(queue.map((q) => q.ms), [0, 100, 200]);
    queue.forEach((q) => q.fn());
    assert.equal(store.get().scene.lines[0].through, "a");
    assert.ok(done);
  });
});
