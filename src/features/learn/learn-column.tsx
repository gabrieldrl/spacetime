"use client";

import { usePersistentState } from "@/hooks/use-persistent-state";
import { totalMarks, type Activity, type Catalog } from "@/learn";
import { ActivityList } from "./activity-list";
import { ActivityView } from "./activity-view";
import type { ProgressState } from "./use-progress";
import type { SessionRun } from "./use-session";

/**
 * The Learn tab of the left column: the course and the problems, or the
 * open activity. Each activity has worlds of its own, opened like any other,
 * where you can do anything the diagram does; going back to the list goes
 * back to the world of yours you were last in.
 */
export function LearnColumn({
  catalog,
  activity,
  run,
  resetKey,
  progress,
  onOpen,
  onBack,
  onFinish,
}: {
  catalog: Catalog;
  /** The activity whose world is open, if one is, and its session. */
  activity?: Activity;
  run?: SessionRun;
  /** Changes when another activity opens, or this one starts again, so its view starts again too. */
  resetKey: string;
  progress: ProgressState;
  onOpen: (id: string) => void;
  onBack: () => void;
  /** Leaves a completed activity for the list, without asking about unsaved changes. */
  onFinish: () => void;
}) {
  const [collectionId, setCollectionId] = usePersistentState("learn:collection", catalog.collections[0]?.id ?? "");
  const previous = activity && catalog.previous(activity.id);
  const next = activity && catalog.next(activity.id);

  if (activity && run) {
    return (
      <ActivityView
        key={resetKey}
        activity={activity}
        run={run}
        onComplete={(score) => {
          progress.mark(activity.id, "solved");
          if (totalMarks(activity) > 0) progress.score(activity.id, score);
        }}
        onShown={() => progress.mark(activity.id, "shown")}
        onBack={() => {
          // Back to the list the activity's in.
          setCollectionId(catalog.collectionOf(activity.id)?.id ?? collectionId);
          onBack();
        }}
        onFinish={() => {
          setCollectionId(catalog.collectionOf(activity.id)?.id ?? collectionId);
          onFinish();
        }}
        onPrevious={previous && (() => onOpen(previous.id))}
        onNext={next && (() => onOpen(next.id))}
      />
    );
  }
  return (
    <ActivityList
      catalog={catalog}
      collectionId={collectionId}
      onChooseCollection={setCollectionId}
      progress={progress.progress}
      scores={progress.scores}
      onOpen={onOpen}
    />
  );
}
