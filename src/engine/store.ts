import { setRelativity } from "@/lib/kinematics";
import { setUnits } from "@/lib/units";
import type { World } from "./world";

/**
 * Holds the one world, lets anything read it or replace it with the next,
 * and tells whoever's listening when it changes. It knows nothing of React.
 */
export type WorldStore = {
  get: () => World;
  set: (next: World | ((world: World) => World)) => void;
  subscribe: (listener: () => void) => () => void;
};

/**
 * A store starting from `initial`. `onChange` hears every change with the
 * world before it, to save it. The maths in `lib` reads the relativity and
 * units from settings the store keeps in step with the world's, so they're
 * set before anyone hears of a change.
 */
export function createWorldStore(initial: World, onChange?: (world: World, previous: World) => void): WorldStore {
  let world = initial;
  const listeners = new Set<() => void>();
  applySettings(world);

  return {
    get: () => world,
    set: (next) => {
      const previous = world;
      world = typeof next === "function" ? next(world) : next;
      if (world === previous) return;
      applySettings(world);
      onChange?.(world, previous);
      for (const listener of listeners) listener();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** Points `lib`'s maths and formatting at the world's relativity and units. */
export function applySettings(world: World) {
  setRelativity(world.settings.relativity);
  setUnits(world.settings.units);
}
