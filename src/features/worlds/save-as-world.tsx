import { Check, Save } from "lucide-react";

/**
 * Saves an activity's world, which isn't saved as you go, as one of your
 * worlds: "Save as world" the first time, "Save changes" after more
 * changes, and a note that it's saved in between.
 */
export function SaveAsWorld({ saved, unsaved, onSave }: { saved: boolean; unsaved: boolean; onSave: () => void }) {
  if (saved && !unsaved) {
    return (
      <span role="status" className="flex items-center gap-1 pr-2 text-xs text-muted motion-safe:animate-fade-in">
        <Check className="size-3.5" aria-hidden />
        Saved to your worlds
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={onSave}
      className="press flex h-7 items-center gap-1.5 rounded-full bg-neutral-900 px-3 text-xs font-medium text-white transition-[opacity,scale] duration-150 ease-out hover:opacity-85 dark:bg-white dark:text-neutral-900"
    >
      <Save className="size-3.5" aria-hidden />
      {saved ? "Save changes" : "Save as world"}
    </button>
  );
}
