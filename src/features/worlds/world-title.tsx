import { Check } from "lucide-react";
import type { ReactNode } from "react";

/**
 * The open world's name, top right of the diagram: a field to rename one of
 * yours, or, for a Learn activity's world, what it is. After it, `status`:
 * that your world is saved, or a button to save an activity's.
 */
export function WorldTitle({
  name,
  kind,
  onRename,
  status = <SavedAsYouGo />,
}: {
  name: string;
  kind?: string;
  onRename?: (name: string) => void;
  status?: ReactNode;
}) {
  return (
    <div className="pointer-events-auto flex h-9 items-center gap-2.5 rounded-full border border-black/10 bg-white/95 pr-1.5 pl-4 text-sm shadow-sm backdrop-blur dark:border-white/10 dark:bg-neutral-900/95">
      {kind && <span className="text-muted">{kind}</span>}
      {onRename ? (
        <input
          aria-label="World name"
          value={name}
          placeholder="Untitled world"
          onChange={(event) => onRename(event.target.value)}
          className="field-sizing-content max-w-64 min-w-24 bg-transparent focus-ring rounded-sm font-medium text-neutral-900 placeholder:text-muted dark:text-white"
        />
      ) : (
        <span className="max-w-64 truncate font-medium text-neutral-900 dark:text-white">{name}</span>
      )}
      {status}
    </div>
  );
}

/** That a world of yours is saved: it saves itself with every change. */
function SavedAsYouGo() {
  return (
    <span className="flex items-center gap-1 pr-2 text-xs text-muted" title="Saved in this browser as you go">
      <Check className="size-3.5" aria-hidden />
      Saved
    </span>
  );
}
