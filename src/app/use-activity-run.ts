import { useEffect, useState, useSyncExternalStore } from "react";
import { bindActions, createWorld, createWorldStore, historyOf, type World, type WorldStore } from "@/engine";
import type { LibraryState } from "@/features/worlds/use-library";
import {
  advance,
  NEW_SESSION,
  stageCount,
  stageOf,
  stageSeed,
  type Activity,
  type Session,
  type SessionEvent,
} from "@/learn";

/** A stage's world, what it was when you last had nothing unsaved in it, and the world of yours it's saved as, once it is. */
type StageWorld = { store: WorldStore; baseline: World; savedId: string | null };

/** An activity being done: where you are, a world for each stage reached, and which steps have changed their world. */
type RunState = { key: string; session: Session; worlds: StageWorld[]; applied: number[] };

const stageWorld = (seed: Activity["world"]): StageWorld => {
  const store = createWorldStore(createWorld(seed));
  return { store, baseline: store.get(), savedId: null };
};

const start = (activity: Activity, key: string): RunState => ({
  key,
  session: NEW_SESSION,
  worlds: [stageWorld(activity.world)],
  applied: [],
});

/** Whether `world` differs from `baseline` in anything worth saving: what's on it, or its settings. */
const differs = (baseline: World, world: World) => baseline.scene !== world.scene || baseline.settings !== world.settings;

const noStore = { subscribe: () => () => {}, get: () => null };

/**
 * The open activity, run: its session, and a world for each of its stages,
 * made as you reach it, from the stage's seed. Going back to a stage shows
 * its world as you left it. A step that changes the world does so the first
 * time it's reached. None of it is saved as you go, and all of it starts
 * again when `key` changes (another activity, or this one started again).
 *
 * Saving makes the world you're in one of yours, named after the activity;
 * saving it again updates that one. `unsaved` says whether any stage's world
 * has changes you made that aren't saved; while it does, the browser asks
 * before the page is left.
 */
export function useActivityRun(activity: Activity | undefined, key: string, library: LibraryState) {
  const [state, setState] = useState<RunState | null>(() => (activity ? start(activity, key) : null));
  let current = state;
  if ((current?.key ?? null) !== (activity ? key : null)) {
    current = activity ? start(activity, key) : null;
    setState(current);
  }

  const stage = current && activity ? stageOf(activity, current.session.step) : 0;
  const here = current?.worlds[stage];
  const world = useSyncExternalStore(here?.store.subscribe ?? noStore.subscribe, here?.store.get ?? noStore.get, noStore.get);

  const dirty = (w: StageWorld, i: number) => differs(w.baseline, i === stage && world ? world : w.store.get());
  const unsaved = !!current?.worlds.some((w, i) => w && dirty(w, i));

  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  if (!current || !activity || !here) return null;
  const run = current;

  const nameFor = (i: number) => (stageCount(activity) > 1 ? `${activity.title} (${i + 1})` : activity.title);
  const saveStage = (worlds: StageWorld[], i: number) => {
    const w = worlds[i];
    const now = w.store.get();
    const savedId = w.savedId ? library.saveOver(w.savedId, now, nameFor(i)) : library.saveAs(now, nameFor(i));
    worlds[i] = { ...w, baseline: now, savedId };
  };

  return {
    session: run.session,
    /** The world you're in: the current stage's. */
    store: here.store,
    stage,
    /** Whether the world you're in has been saved as one of yours, and whether it's changed since. */
    saved: here.savedId !== null,
    changed: dirty(here, stage),
    /** Whether any stage's world has changes that aren't saved. */
    unsaved,
    /** Moves the session on. Reaching a step can start its world, or change the one it's in. */
    send: (...events: SessionEvent[]) => {
      const session = events.reduce((s, event) => advance(s, event, activity), run.session);
      const worlds = [...run.worlds];
      let applied = run.applied;
      const to = stageOf(activity, session.step);
      worlds[to] ??= stageWorld(stageSeed(activity, to));
      const change = activity.steps[session.step]?.world;
      if (session.step !== run.session.step && change?.kind === "change" && !applied.includes(session.step)) {
        const w = worlds[to];
        const clean = !differs(w.baseline, w.store.get());
        change.apply(bindActions(w.store));
        // The activity's own change isn't one of yours to undo, either.
        historyOf(w.store).clear();
        // The activity's own change isn't one of yours to save.
        if (clean) worlds[to] = { ...w, baseline: w.store.get() };
        applied = [...applied, session.step];
      }
      setState({ ...run, session, worlds, applied });
      return session;
    },
    /** Saves the world you're in as one of yours. */
    save: () => {
      const worlds = [...run.worlds];
      saveStage(worlds, stage);
      setState({ ...run, worlds });
    },
    /** Saves every stage's world that has unsaved changes. */
    saveAll: () => {
      const worlds = [...run.worlds];
      worlds.forEach((w, i) => w && dirty(w, i) && saveStage(worlds, i));
      setState({ ...run, worlds });
    },
  };
}

export type ActivityRunState = NonNullable<ReturnType<typeof useActivityRun>>;
