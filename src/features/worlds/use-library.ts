import {
  addWorld,
  browserStorage,
  clearSpace,
  copyWorld,
  defaultLibrary,
  newWorldEntry,
  removeWorld,
  renameWorld,
  saveWorld,
  touchWorld,
  worldName,
  worldSpace,
  type Library,
  type World,
} from "@/engine";
import { usePersistentState } from "@/hooks/use-persistent-state";

/**
 * Your saved worlds, and the ways to change the list: make one, copy one,
 * save one, rename, note a change, and delete. The list is saved in this
 * browser; each world's contents are saved in its own space.
 */
export function useLibrary() {
  const [entries, setEntries] = usePersistentState<Library>("worlds", () => defaultLibrary(Date.now()));

  /** Saves `world` as a new world, named `name` ("name 2" if that's taken), and returns its id. */
  const saveAs = (world: World, name: string) => {
    const id = crypto.randomUUID();
    saveWorld(browserStorage(), worldSpace(id), world);
    setEntries((library) => addWorld(library, newWorldEntry(library, id, Date.now(), name)));
    return id;
  };

  return {
    entries,
    find: (id: string) => entries.find((e) => e.id === id),
    /** Makes an empty world, and returns its id. */
    create: () => {
      const id = crypto.randomUUID();
      setEntries((library) => addWorld(library, newWorldEntry(library, id, Date.now())));
      return id;
    },
    /** Copies a world, contents and all, as "… copy", and returns the copy's id. */
    duplicate: (id: string) => {
      const source = entries.find((e) => e.id === id);
      const copy = crypto.randomUUID();
      copyWorld(browserStorage(), worldSpace(id), worldSpace(copy));
      setEntries((library) =>
        addWorld(library, newWorldEntry(library, copy, Date.now(), `${source ? worldName(source) : "World"} copy`)),
      );
      return copy;
    },
    saveAs,
    /** Saves `world` over the world `id`, or as a new one named `name` if that's been deleted. Returns the id. */
    saveOver: (id: string, world: World, name: string) => {
      if (!entries.some((e) => e.id === id)) return saveAs(world, name);
      clearSpace(browserStorage(), worldSpace(id));
      saveWorld(browserStorage(), worldSpace(id), world);
      setEntries((library) => touchWorld(library, id, Date.now(), 0));
      return id;
    },
    rename: (id: string, name: string) => setEntries((library) => renameWorld(library, id, name)),
    /** Notes that a world just changed, for "edited just now". */
    touch: (id: string) => setEntries((library) => touchWorld(library, id, Date.now())),
    /** Deletes a world and everything saved in it. */
    remove: (id: string) => {
      clearSpace(browserStorage(), worldSpace(id));
      setEntries((library) => removeWorld(library, id));
    },
  };
}

export type LibraryState = ReturnType<typeof useLibrary>;
