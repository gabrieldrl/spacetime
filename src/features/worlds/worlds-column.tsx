"use client";

import { Copy, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { IconButton } from "@/components/ui/icon-button";
import { byRecent, worldName, type WorldEntry } from "@/engine";
import { useNow } from "@/hooks/use-now";
import { timeAgo } from "@/lib/time-ago";
import type { LibraryState } from "./use-library";

/**
 * Your saved worlds, most recently changed first: open one, make a new one,
 * copy one, or delete one. Each is saved as you go, so there's nothing to
 * save.
 */
export function WorldsColumn({
  library,
  openId,
  onOpen,
}: {
  library: LibraryState;
  /** The world open now. */
  openId: string | null;
  /** Opens a world; `world` makes or finds it, and runs only once it's allowed to open. */
  onOpen: (world: () => string) => void;
}) {
  const now = useNow();
  const [deleting, setDeleting] = useState<WorldEntry | null>(null);

  const remove = (entry: WorldEntry) => {
    // The open world can't be left open once it's gone: open the next most recent, or a new one.
    if (entry.id === openId) {
      const next = byRecent(library.entries).find((e) => e.id !== entry.id);
      onOpen(() => (next ? next.id : library.create()));
    }
    library.remove(entry.id);
    setDeleting(null);
  };

  return (
    <>
      <ul className="-mx-2 space-y-0.5">
        {byRecent(library.entries).map((entry) => {
          const open = entry.id === openId;
          return (
            <li
              key={entry.id}
              className={`group flex items-center rounded-lg pr-1 transition-colors ${
                open ? "bg-black/5 ring-1 ring-muted ring-inset dark:bg-white/10" : "hover:bg-black/[0.03] dark:hover:bg-white/5"
              }`}
            >
              <button
                type="button"
                aria-current={open ? "true" : undefined}
                onClick={() => onOpen(() => entry.id)}
                className="min-w-0 flex-1 px-2 py-2 text-left"
              >
                <span title={worldName(entry)} className="block truncate font-medium text-neutral-900 dark:text-white">
                  {worldName(entry)}
                </span>
                <span className="block text-xs text-muted">Edited {timeAgo(entry.updatedAt, now)}</span>
              </button>
              <div className="flex transition-opacity pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100">
                <IconButton label={`Copy ${worldName(entry)}`} onClick={() => onOpen(() => library.duplicate(entry.id))}>
                  <Copy className="size-3.5" aria-hidden />
                </IconButton>
                <IconButton
                  label={`Delete ${worldName(entry)}`}
                  onClick={() => setDeleting(entry)}
                  className="hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
                >
                  <Trash2 className="size-3.5" aria-hidden />
                </IconButton>
              </div>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={() => onOpen(library.create)}
        className="press mt-4 flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-neutral-900 text-sm font-medium text-white transition-[opacity,scale] duration-150 ease-out hover:opacity-85 dark:bg-white dark:text-neutral-900"
      >
        <Plus className="size-4" aria-hidden />
        New world
      </button>

      <ConfirmDialog
        open={!!deleting}
        title={`Delete “${deleting ? worldName(deleting) : ""}”?`}
        confirmLabel="Delete world"
        onConfirm={() => deleting && remove(deleting)}
        onCancel={() => setDeleting(null)}
      >
        This deletes the world and everything on it. You can’t undo this.
      </ConfirmDialog>
    </>
  );
}
