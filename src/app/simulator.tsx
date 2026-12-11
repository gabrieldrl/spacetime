"use client";

import { FolderOpen, GraduationCap } from "lucide-react";
import { use, useMemo, useState } from "react";
import { browser } from "react-dom";
import { Column } from "@/components/ui/column";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { CATALOG } from "@/content";
import { count } from "@/lib/plural";
import { stageCount } from "@/learn";
import { browserStorage, clearSpace, createWorldStore, loadWorld, saveWorld } from "@/engine";
import { LearnColumn } from "@/features/learn/learn-column";
import { useProgress } from "@/features/learn/use-progress";
import { Workspace } from "@/features/workspace/workspace";
import { SaveAsWorld } from "@/features/worlds/save-as-world";
import { WorldTitle } from "@/features/worlds/world-title";
import { WorldsColumn } from "@/features/worlds/worlds-column";
import { WorldContext } from "@/hooks/use-world";
import { useActivityRun } from "./use-activity-run";
import { useOpenWorld } from "./use-open-world";

/**
 * The app: on a grey page, the left column (your saved worlds, or Learn,
 * by its tabs) and the diagram, each in a rounded pane. It makes one
 * world store for whichever world is open, yours or a Learn activity's, and
 * hands it to both: the diagram and Learn read and change the same world.
 */
export function Simulator() {
  use(browser("Worlds are saved in this browser's local storage."));
  const nav = useOpenWorld(CATALOG);
  const { library, mine, activity, space, tab } = nav;
  const progress = useProgress();
  // Clearing starts the open world again: yours empty, an activity's as it sets it.
  const [run, setRun] = useState(0);

  // An activity's worlds always open as it sets them, and aren't saved: its run keeps them.
  const learning = useActivityRun(activity, `${space}#${run}`, library);
  const mineStore = useMemo(() => {
    if (activity) return null;
    const storage = browserStorage();
    return createWorldStore(loadWorld(storage, space), (world, previous) => {
      saveWorld(storage, space, world, previous);
      // Your worlds note when they last changed, for the list.
      if (mine && (world.scene !== previous.scene || world.settings !== previous.settings)) library.touch(mine.id);
    });
    // A new store for each world opened, and again after clearing. The activity and world are part of the space.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [space, run]);

  const store = learning?.store ?? mineStore;
  const noun = activity?.kind === "lesson" ? "lesson" : "problem";

  // Leaving an activity with unsaved changes asks first: what to do once it's allowed.
  const [leaving, setLeaving] = useState<(() => void) | null>(null);
  const leave = (go: () => void) => (learning?.unsaved ? setLeaving(() => go) : go());

  if (!store) return null;

  return (
    <WorldContext value={store}>
      {/* Side by side on wide screens; on narrow ones (and at high zoom) the column sits above the diagram. */}
      <div className="flex size-full flex-col gap-2 bg-neutral-200 p-2 lg:flex-row dark:bg-black">
        <aside
          aria-label="Sidebar"
          className="shrink-0 overflow-hidden rounded-2xl max-lg:h-[40dvh] lg:w-[21rem] bg-white text-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
        >
          <Column
            label="Sidebar"
            tabs={[
              { id: "worlds", label: "Worlds", icon: FolderOpen },
              { id: "learn", label: "Learn", icon: GraduationCap },
            ]}
            value={tab}
            onChange={nav.setTab}
            heading={tab === "learn" ? "Learn" : "Worlds"}
            subtitle={tab === "worlds" ? count(library.entries.length, { one: "world", other: "worlds" }) : undefined}
          >
            {tab === "learn" ? (
              <LearnColumn
                catalog={CATALOG}
                activity={activity}
                run={learning ?? undefined}
                resetKey={`${space}#${run}`}
                progress={progress}
                onOpen={(id) => leave(() => nav.openActivity(id))}
                onBack={() => leave(nav.leaveActivity)}
                onFinish={nav.leaveActivity}
              />
            ) : (
              <WorldsColumn
                library={library}
                openId={activity ? null : (mine?.id ?? null)}
                onOpen={(world) => leave(() => nav.openMine(world()))}
              />
            )}
          </Column>
        </aside>
        <section aria-label="Diagram" className="relative min-h-0 min-w-0 flex-1 overflow-hidden rounded-2xl bg-white dark:bg-neutral-950">
          <Workspace
            key={`${space}#${run}#${learning?.stage ?? 0}`}
            exportName={activity?.title ?? mine?.name ?? "Spacetime diagram"}
            header={
              activity ? (
                <WorldTitle
                  kind={activity.kind === "lesson" ? "Lesson" : "Problem"}
                  name={activity.title}
                  status={learning && <SaveAsWorld saved={learning.saved} unsaved={learning.changed} onSave={learning.save} />}
                />
              ) : (
                mine && <WorldTitle name={mine.name} onRename={(name) => library.rename(mine.id, name)} />
              )
            }
            banner={
              activity &&
              tab !== "learn" && (
                <button
                  type="button"
                  onClick={() => nav.setTab("learn")}
                  className="press pointer-events-auto flex animate-enter items-center gap-2 rounded-full border border-black/10 bg-white/95 py-1.5 pr-3.5 pl-3 transition-[scale] duration-150 ease-out text-sm shadow-sm backdrop-blur dark:border-white/10 dark:bg-neutral-900/95"
                >
                  <GraduationCap className="size-4 text-muted" aria-hidden />
                  <span className="text-muted">Show the {noun}</span>
                </button>
              )
            }
            clearCopy={
              activity
                ? {
                    action: `Start this ${noun} again`,
                    title: `Start this ${noun} again?`,
                    confirm: "Start again",
                    body: `This deletes everything you’ve added and puts the diagram back as the ${noun} set it. The hints and solution are hidden again. If you’ve solved it, it stays marked as solved. You can’t undo this.`,
                  }
                : undefined
            }
            onClear={() => {
              if (!activity) clearSpace(browserStorage(), space);
              setRun((r) => r + 1);
            }}
          />
        </section>
      </div>

      <ConfirmDialog
        open={!!leaving}
        title="Leave without saving?"
        confirmLabel="Leave without saving"
        onConfirm={() => {
          leaving?.();
          setLeaving(null);
        }}
        onCancel={() => setLeaving(null)}
        cancelButton={false}
        alternative={{
          label: "Save as world",
          onClick: () => {
            learning?.saveAll();
            leaving?.();
            setLeaving(null);
          },
        }}
      >
        {activity && stageCount(activity) > 1
          ? `You’ve changed this ${noun}’s diagrams. They open as the ${noun} sets them every time, so these changes are lost unless you save them as your worlds.`
          : `You’ve changed this ${noun}’s diagram. It opens as the ${noun} sets it every time, so these changes are lost unless you save them as one of your worlds.`}
      </ConfirmDialog>
    </WorldContext>
  );
}
