import { X } from "lucide-react";
import { IconButton } from "./icon-button";

/**
 * A short message about something just done, with one action, such as
 * "E₃ deleted. Undo". It stays until it's dismissed or replaced, so there's
 * always time to undo. Put it inside a live region that's always there, so
 * screen readers announce it.
 */
export function Toast({
  message,
  actionLabel,
  onAction,
  onDismiss,
}: {
  message: string;
  actionLabel: string;
  onAction: () => void;
  onDismiss: () => void;
}) {
  return (
    <div
      className="pointer-events-auto flex animate-enter items-center gap-1 rounded-full bg-neutral-900 py-1 pr-1 pl-4 text-sm text-white shadow-lg dark:bg-white dark:text-neutral-900"
    >
      <span className="pr-2">{message}</span>
      <button
        type="button"
        onClick={onAction}
        className="press rounded-full px-3 py-1.5 font-medium transition-[background-color,scale] duration-150 ease-out hover:bg-white/15 dark:hover:bg-black/10"
      >
        {actionLabel}
      </button>
      <IconButton
        label="Dismiss"
        onClick={onDismiss}
        className="text-white/60 hover:bg-white/15 hover:text-white dark:text-neutral-500 dark:hover:bg-black/10 dark:hover:text-neutral-900"
      >
        <X className="size-3.5" aria-hidden />
      </IconButton>
    </div>
  );
}
