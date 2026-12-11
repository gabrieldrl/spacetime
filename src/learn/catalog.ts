import type { Activity } from "./activity";

/** Activities under one heading, such as a syllabus point. */
export type Group = { title: string; activities: Activity[] };

/** A list of activities in groups, such as the course or the problems, shown one at a time. */
export type Collection = { id: string; title: string; groups: Group[] };

/**
 * Every activity, in its collections, with ways to find one, the collection
 * it's in, and its neighbours there.
 */
export type Catalog = {
  collections: Collection[];
  activities: Activity[];
  byId: (id: string | null | undefined) => Activity | undefined;
  collectionOf: (id: string) => Collection | undefined;
  /** Its place in its collection, from 1. */
  number: (id: string) => number;
  previous: (id: string) => Activity | undefined;
  next: (id: string) => Activity | undefined;
};

export function createCatalog(collections: Collection[]): Catalog {
  const lists = collections.map((c) => ({ collection: c, activities: c.groups.flatMap((g) => g.activities) }));
  const activities = lists.flatMap((l) => l.activities);
  const seen = new Set<string>();
  for (const a of activities) {
    if (seen.has(a.id)) throw new Error(`Two activities have the id "${a.id}".`);
    seen.add(a.id);
  }
  const listOf = (id: string) => lists.find((l) => l.activities.some((a) => a.id === id));
  const place = (id: string) => {
    const list = listOf(id);
    return { list: list?.activities ?? [], index: list ? list.activities.findIndex((a) => a.id === id) : -1 };
  };
  return {
    collections,
    activities,
    byId: (id) => activities.find((a) => a.id === id),
    collectionOf: (id) => listOf(id)?.collection,
    number: (id) => place(id).index + 1,
    previous: (id) => {
      const { list, index } = place(id);
      return index > 0 ? list[index - 1] : undefined;
    },
    next: (id) => {
      const { list, index } = place(id);
      return index >= 0 ? list[index + 1] : undefined;
    },
  };
}
