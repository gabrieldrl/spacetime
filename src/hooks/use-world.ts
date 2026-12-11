import { createContext, use, useEffect, useMemo, useSyncExternalStore } from "react";
import { bindActions, historyOf, type World, type WorldActions, type WorldStore } from "@/engine";

/**
 * The one world store, for everything inside it. This and the hooks below
 * are the only place React meets the engine: UI reads the world with
 * `useWorld` and changes it with `useActions`.
 */
export const WorldContext = createContext<WorldStore | null>(null);

export function useWorldStore(): WorldStore {
  const store = use(WorldContext);
  if (!store) throw new Error("useWorldStore needs a WorldContext above it.");
  return store;
}

/** The world now; the component renders again whenever it changes. */
export function useWorld(): World {
  const store = useWorldStore();
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}

/** The world's actions, bound to its store. */
export function useActions(): WorldActions {
  const store = useWorldStore();
  return useMemo(() => bindActions(store), [store]);
}

/** Undo and redo for the world, and whether there's anything to undo or redo. */
export function useHistory() {
  const history = historyOf(useWorldStore());
  const canUndo = useSyncExternalStore(history.subscribe, history.canUndo, history.canUndo);
  const canRedo = useSyncExternalStore(history.subscribe, history.canRedo, history.canRedo);
  return { undo: history.undo, redo: history.redo, canUndo, canRedo };
}

/** How fast time plays, in units of ct a second. */
const SPEED = 1;

/** While the world's clock is playing, moves its time on each animation frame. */
export function usePlayback() {
  const playing = useWorld().clock.playing;
  const act = useActions();
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      act.tick(((now - last) / 1000) * SPEED);
      last = now;
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, act]);
}
