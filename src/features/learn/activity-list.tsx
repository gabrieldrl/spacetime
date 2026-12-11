import { CircleCheck, Eye } from "lucide-react";
import { countSolved, totalMarks, type Catalog, type Collection, type Progress, type Scores } from "@/learn";
import { count } from "@/lib/plural";

/**
 * Learn's list: a card for each collection, side by side, to choose which
 * shows, and below them its activities under their headings, with how far
 * you've got with each.
 */
export function ActivityList({
  catalog,
  collectionId,
  onChooseCollection,
  progress,
  scores,
  onOpen,
}: {
  catalog: Catalog;
  collectionId: string;
  onChooseCollection: (id: string) => void;
  progress: Progress;
  scores: Scores;
  onOpen: (id: string) => void;
}) {
  const shown = catalog.collections.find((c) => c.id === collectionId) ?? catalog.collections[0];
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-2">
        {catalog.collections.map((collection) => (
          <CollectionCard
            key={collection.id}
            collection={collection}
            chosen={collection.id === shown.id}
            progress={progress}
            onChoose={() => onChooseCollection(collection.id)}
          />
        ))}
      </div>

      {shown.groups.map(({ title, activities }) => (
        <section key={title} aria-label={title || shown.title}>
          {title && <h3 className="mb-1 text-xs font-medium text-muted">{title}</h3>}
          <ul className="-mx-2 space-y-0.5">
            {activities.map((activity) => {
              const status = progress[activity.id];
              // Problems are marked; a lesson's few marked steps are practice.
              const marks = activity.kind === "problem" ? totalMarks(activity) : 0;
              const best = scores[activity.id];
              return (
                <li key={activity.id}>
                  <button
                    type="button"
                    onClick={() => onOpen(activity.id)}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-black/[0.04] dark:hover:bg-white/5"
                  >
                    <span className="w-4 shrink-0 text-right text-muted tabular-nums">{catalog.number(activity.id)}</span>
                    <span className="min-w-0 flex-1 font-medium text-neutral-900 dark:text-white">{activity.title}</span>
                    {marks > 0 && (
                      <span className="shrink-0 text-xs text-muted tabular-nums">
                        {best !== undefined ? `${best}/${marks}` : count(marks, { one: "mark", other: "marks" })}
                      </span>
                    )}
                    {status === "solved" && (
                      <CircleCheck className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-label="Done" />
                    )}
                    {status === "shown" && <Eye className="size-4 shrink-0 text-muted" aria-label="Solution shown" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** A collection to choose: its title and how many of its activities are done. */
function CollectionCard({
  collection,
  chosen,
  progress,
  onChoose,
}: {
  collection: Collection;
  chosen: boolean;
  progress: Progress;
  onChoose: () => void;
}) {
  const activities = collection.groups.flatMap((g) => g.activities);
  const noun = activities.every((a) => a.kind === "lesson")
    ? { one: "lesson", other: "lessons" }
    : { one: "problem", other: "problems" };
  return (
    <button
      type="button"
      aria-pressed={chosen}
      onClick={onChoose}
      className={`press focus-ring flex flex-col items-start gap-1 rounded-xl p-3 text-left transition-[background-color,box-shadow,scale] duration-150 ease-out ${
        chosen
          ? "bg-neutral-100 ring-1 ring-muted ring-inset dark:bg-white/10"
          : "bg-neutral-100/60 hover:bg-neutral-100 dark:bg-white/5 dark:hover:bg-white/10"
      }`}
    >
      <span className="font-medium text-neutral-900 dark:text-white">{collection.title}</span>
      <span className="text-xs text-muted tabular-nums">
        {countSolved(progress, activities)} of {count(activities.length, noun)} done
      </span>
    </button>
  );
}
