import { activitySpace, byRecent, MAIN_WORLD_ID, worldSpace, type WorldEntry } from "@/engine";
import { useLibrary } from "@/features/worlds/use-library";
import { usePersistentState } from "@/hooks/use-persistent-state";
import type { Activity, Catalog } from "@/learn";

/** Which world is open: one of yours, or a Learn activity's. */
type OpenRef = { kind: "mine" | "activity"; id: string };

/** What the left column shows. */
export type Tab = "worlds" | "learn";

/**
 * Which world is open and what the left column shows, saved in this
 * browser. Your worlds open from Worlds, as you left them. An activity's
 * world opens from Learn, always as the activity sets it; it becomes one of
 * yours only if you save it. If what was open has gone, your most recent
 * world opens instead.
 */
export function useOpenWorld(catalog: Catalog) {
  const library = useLibrary();
  const [ref, setRef] = usePersistentState<OpenRef>("open", { kind: "mine", id: MAIN_WORLD_ID });
  const [lastWorld, setLastWorld] = usePersistentState("lastWorld", MAIN_WORLD_ID);
  const [tab, setTab] = usePersistentState<Tab>("tab", "worlds");

  const activity: Activity | undefined = ref.kind === "activity" ? catalog.byId(ref.id) : undefined;
  const mine: WorldEntry | undefined = activity
    ? undefined
    : (library.find(ref.id) ?? library.find(lastWorld) ?? byRecent(library.entries)[0]);

  const openMine = (id: string) => {
    setRef({ kind: "mine", id });
    setLastWorld(id);
  };

  return {
    library,
    /** The open world, if it's yours. */
    mine,
    /** The open activity, if it's Learn's. */
    activity,
    /** Which world is open: where yours is saved, or which activity's. */
    space: activity ? activitySpace(activity.id) : worldSpace(mine?.id ?? MAIN_WORLD_ID),
    openMine,
    /** Opens an activity's world, as it sets it, with Learn showing. */
    openActivity: (id: string) => {
      setRef({ kind: "activity", id });
      setTab("learn");
    },
    /** Leaves an activity for the world of yours you were last in. */
    leaveActivity: () => openMine(lastWorld),
    tab,
    setTab,
  };
}
