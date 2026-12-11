import { createWorld, type World, type WorldSeed } from "./world";

/** What every saved key starts with. */
export const STORAGE_PREFIX = "spacetime:v1:";

/**
 * Keys that are preferences rather than part of a world: the same whichever
 * world is open, and kept when one is cleared.
 */
export const SHARED_KEYS = ["theme", "light", "units", "learn:progress", "worlds", "open", "tab", "lastWorld"];

/**
 * What the keys of worlds other than the first start with: your other
 * saved worlds', and activities' (which older versions saved), so they're
 * never taken for the first world's.
 */
const OTHER_SPACES = ["problem:", "world:"];

/** The space that names an activity's world, telling it apart from others. Its world isn't saved there. */
export const activitySpace = (id: string) => `problem:${id}:`;

/** Somewhere to keep strings by key: this browser's localStorage, or a stand-in in tests. */
export type KeyValueStorage = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
  keys: () => string[];
};

/** This browser's localStorage. If it's full or turned off, saving quietly does nothing. */
export const browserStorage = (): KeyValueStorage => ({
  getItem: (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Full or turned off: the world still works, it just won't be there next time.
    }
  },
  removeItem: (key) => localStorage.removeItem(key),
  keys: () => Object.keys(localStorage),
});

/** Which part of the world each key holds. Saving writes only the parts that changed. */
type Slice = { key: string; get: (w: World) => unknown; put: (w: World, value: never) => World };
const SLICES: Slice[] = [
  { key: "frames", get: (w) => w.scene.frames, put: (w, frames) => ({ ...w, scene: { ...w.scene, frames } }) },
  { key: "events", get: (w) => w.scene.events, put: (w, events) => ({ ...w, scene: { ...w.scene, events } }) },
  { key: "lines", get: (w) => w.scene.lines, put: (w, lines) => ({ ...w, scene: { ...w.scene, lines } }) },
  {
    key: "measurements",
    get: (w) => w.scene.measurements,
    put: (w, measurements) => ({ ...w, scene: { ...w.scene, measurements } }),
  },
  { key: "observer", get: (w) => w.clock.observerId, put: (w, observerId) => ({ ...w, clock: { ...w.clock, observerId } }) },
  { key: "time", get: (w) => w.clock.tau, put: (w, tau) => ({ ...w, clock: { ...w.clock, tau } }) },
  { key: "timeRange", get: (w) => w.clock.range, put: (w, range) => ({ ...w, clock: { ...w.clock, range } }) },
  {
    key: "relativity",
    get: (w) => w.settings.relativity,
    put: (w, relativity) => ({ ...w, settings: { ...w.settings, relativity } }),
  },
  { key: "unitSystem", get: (w) => w.settings.units, put: (w, units) => ({ ...w, settings: { ...w.settings, units } }) },
  { key: "pan", get: (w) => w.view.pan, put: (w, pan) => ({ ...w, view: { ...w.view, pan } }) },
  { key: "zoom", get: (w) => w.view.zoom, put: (w, zoom) => ({ ...w, view: { ...w.view, zoom } }) },
];

/** The world saved in `space`, or one made from `seed` for anything not saved yet. */
export function loadWorld(storage: KeyValueStorage, space: string, seed?: WorldSeed): World {
  return SLICES.reduce((world, slice) => {
    const saved = storage.getItem(STORAGE_PREFIX + space + slice.key);
    if (saved === null) return world;
    try {
      return slice.put(world, JSON.parse(saved) as never);
    } catch {
      return world;
    }
  }, createWorld(seed));
}

/** Saves the parts of `world` that differ from `previous`. Selection and playing aren't saved. */
export function saveWorld(storage: KeyValueStorage, space: string, world: World, previous?: World) {
  for (const slice of SLICES) {
    const value = slice.get(world);
    if (!previous || value !== slice.get(previous)) storage.setItem(STORAGE_PREFIX + space + slice.key, JSON.stringify(value));
  }
}

/**
 * The keys saved in `space`, without the prefix and the space. The first
 * world's space, "", is every key that isn't another space's or shared.
 */
export function keysIn(storage: KeyValueStorage, space: string): string[] {
  return storage.keys().flatMap((stored) => {
    if (!stored.startsWith(STORAGE_PREFIX)) return [];
    const key = stored.slice(STORAGE_PREFIX.length);
    if (space) return key.startsWith(space) ? [key.slice(space.length)] : [];
    return OTHER_SPACES.some((other) => key.startsWith(other)) || SHARED_KEYS.includes(key) ? [] : [key];
  });
}

/** Forgets what's saved in `space`, so it starts again from its seed. No other space is touched. */
export function clearSpace(storage: KeyValueStorage, space: string) {
  for (const key of keysIn(storage, space)) storage.removeItem(STORAGE_PREFIX + space + key);
}

/**
 * Saves the world in `from` into `to`, as it is now: what's saved, over its
 * `seed`, so a world that hasn't changed from its seed copies too. Only the
 * world is copied, nothing else kept in its space.
 */
export function copyWorld(storage: KeyValueStorage, from: string, to: string, seed?: WorldSeed) {
  saveWorld(storage, to, loadWorld(storage, from, seed));
}
