import { usePersistentState } from "@/hooks/use-persistent-state";
import { record, recordScore, type Progress, type Scores, type Status } from "@/learn";

/** Your progress through Learn, and your best marks on each problem, saved in this browser, whichever world is open. */
export function useProgress() {
  const [progress, setProgress] = usePersistentState<Progress>("learn:progress", {});
  const [scores, setScores] = usePersistentState<Scores>("learn:scores", {});
  return {
    progress,
    scores,
    mark: (id: string, status: Status) => setProgress((p) => record(p, id, status)),
    score: (id: string, marks: number) => setScores((s) => recordScore(s, id, marks)),
  };
}

export type ProgressState = ReturnType<typeof useProgress>;
