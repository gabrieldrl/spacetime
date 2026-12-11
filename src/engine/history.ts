import type { WorldStore } from "./store";
import type { Scene, Settings, World } from "./world";

/** What undo puts back: what's on the diagram, and its settings. Not the view or the time. */
type Snapshot = { scene: Scene; settings: Settings };

/**
 * Undo and redo for a world store. Changes that come quickly one after
 * another, such as dragging a slider or typing a name, are one step.
 */
export type History = {
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  /** Forgets every step, so what's there now can't be undone, such as a lesson's own change to its diagram. */
  clear: () => void;
  /** Hears whenever what can be undone or redone changes. */
  subscribe: (listener: () => void) => () => void;
};

/** Changes closer together than this, in milliseconds, are one step to undo. */
export const MERGE_WITHIN = 400;

/** The most steps kept to undo. */
const LIMIT = 200;

const snapshot = (world: World): Snapshot => ({ scene: world.scene, settings: world.settings });

/**
 * A history that starts now: changes to `store` from here on can be undone.
 * `now` gives the time in milliseconds, so tests can set it.
 */
export function createHistory(store: WorldStore, now: () => number = () => Date.now()): History {
  const past: Snapshot[] = [];
  let future: Snapshot[] = [];
  let last = snapshot(store.get());
  let lastChange = -Infinity;
  // Set while undo or redo changes the store, so the change isn't recorded as a new step.
  let restoring = false;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());

  store.subscribe(() => {
    const world = store.get();
    if (world.scene === last.scene && world.settings === last.settings) return;
    const previous = last;
    last = snapshot(world);
    if (restoring) return;
    const time = now();
    if (time - lastChange > MERGE_WITHIN || !past.length) {
      past.push(previous);
      if (past.length > LIMIT) past.shift();
    }
    lastChange = time;
    future = [];
    notify();
  });

  const restore = (to: Snapshot) => {
    restoring = true;
    store.set((world) => {
      const { selection } = world.view;
      const items = selection && (to.scene[`${selection.kind}s`] as { id: string }[]);
      // Leave nothing selected that isn't there any more.
      const keep = !selection || !!items?.some((item) => item.id === selection.id);
      return { ...world, ...to, view: keep ? world.view : { ...world.view, selection: null } };
    });
    restoring = false;
    // The next change starts a step of its own.
    lastChange = -Infinity;
    notify();
  };

  return {
    undo: () => {
      const to = past.pop();
      if (!to) return;
      future.push(snapshot(store.get()));
      restore(to);
    },
    redo: () => {
      const to = future.pop();
      if (!to) return;
      past.push(snapshot(store.get()));
      restore(to);
    },
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,
    clear: () => {
      past.length = 0;
      future = [];
      lastChange = -Infinity;
      notify();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

const histories = new WeakMap<WorldStore, History>();

/** The store's history, started the first time it's asked for. */
export function historyOf(store: WorldStore): History {
  let history = histories.get(store);
  if (!history) {
    history = createHistory(store);
    histories.set(store, history);
  }
  return history;
}
