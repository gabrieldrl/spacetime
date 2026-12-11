import type { Activity } from "./activity";

/** How far you've got with an activity: done, or its solution's been shown without doing it. */
export type Status = "solved" | "shown";

export type Progress = Record<string, Status>;

/** Progress with `id` marked; being solved counts for more than having been shown. */
export const record = (progress: Progress, id: string, status: Status): Progress =>
  progress[id] === "solved" || progress[id] === status ? progress : { ...progress, [id]: status };

export const countSolved = (progress: Progress, activities: Activity[]) =>
  activities.filter((a) => progress[a.id] === "solved").length;

/** Your best marks on each problem that has them. */
export type Scores = Record<string, number>;

/** Scores with `score` kept for `id`, if it's your best. */
export const recordScore = (scores: Scores, id: string, score: number): Scores =>
  (scores[id] ?? -1) >= score ? scores : { ...scores, [id]: score };
