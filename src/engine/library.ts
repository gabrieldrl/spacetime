// Your saved worlds: a list of names and dates. Each world's contents are
// saved in a space of its own (see `persistence.ts`); this is only the
// index, so the list can show them without loading them. A Learn
// activity's world isn't one of them: it always opens as the activity sets
// it, and becomes one of yours only if you save it as one.

/** The world that was there before worlds had names: it keeps the space it always had, "". */
export const MAIN_WORLD_ID = "main";

/** What a world with no name is called. */
export const UNTITLED = "Untitled world";

/** One saved world: its name, and when it was made and last changed (in ms since 1970). */
export type WorldEntry = { id: string; name: string; createdAt: number; updatedAt: number };

export type Library = WorldEntry[];

/** Where a world is saved. */
export const worldSpace = (id: string) => (id === MAIN_WORLD_ID ? "" : `world:${id}:`);

/** The library before anything's been saved: the one world you've always had. */
export const defaultLibrary = (now: number): Library => [
  { id: MAIN_WORLD_ID, name: "My diagram", createdAt: now, updatedAt: now },
];

export const worldName = (entry: WorldEntry) => entry.name.trim() || UNTITLED;

/** A new entry, named "Untitled world", or "Untitled world 2" and on if that's taken. */
export function newWorldEntry(library: Library, id: string, now: number, base = UNTITLED): WorldEntry {
  const taken = new Set(library.map(worldName));
  let name = base;
  for (let n = 2; taken.has(name); n++) name = `${base} ${n}`;
  return { id, name, createdAt: now, updatedAt: now };
}

export const addWorld = (library: Library, entry: WorldEntry): Library => [...library, entry];

export const renameWorld = (library: Library, id: string, name: string): Library =>
  library.map((e) => (e.id === id ? { ...e, name } : e));

/**
 * Notes that a world changed at `now`. It changes on every drag, so it's
 * noted at most once every `every` ms, which is all "edited 2 minutes ago" needs.
 */
export function touchWorld(library: Library, id: string, now: number, every = 10_000): Library {
  const entry = library.find((e) => e.id === id);
  if (!entry || now - entry.updatedAt < every) return library;
  return library.map((e) => (e.id === id ? { ...e, updatedAt: now } : e));
}

export const removeWorld = (library: Library, id: string): Library => library.filter((e) => e.id !== id);

/** The most recently changed first. */
export const byRecent = (library: Library) => [...library].sort((a, b) => b.updatedAt - a.updatedAt);
