import { useEffect, useRef, type ReactNode } from "react";

/**
 * A modal that asks before something that can't be undone. Escape, clicking
 * outside it or Cancel closes it; focus starts on Cancel, so Enter is safe.
 * With `cancelButton` off there's no Cancel button, so focus starts on the
 * alternative; Escape and clicking outside still close it.
 */
export function ConfirmDialog({
  open,
  title,
  confirmLabel,
  onConfirm,
  onCancel,
  alternative,
  cancelButton = true,
  children,
}: {
  open: boolean;
  title: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** Another way forward that isn't destructive, such as saving first. */
  alternative?: { label: string; onClick: () => void };
  cancelButton?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      onClose={onCancel}
      // A click on the dialog itself, not its contents, is a click on the backdrop.
      onClick={(event) => event.target === event.currentTarget && onCancel()}
      className="m-auto w-[min(24rem,calc(100%-2rem))] rounded-2xl border border-black/10 bg-white p-0 text-sm text-neutral-600 shadow-xl backdrop:bg-black/40 backdrop:backdrop-blur-[2px] dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-300"
    >
      <div className="space-y-2 p-5">
        <h2 id="confirm-title" className="text-base font-medium text-neutral-900 dark:text-white">
          {title}
        </h2>
        <div className="text-pretty">{children}</div>
      </div>
      <div className="flex justify-end gap-2 px-5 pb-5">
        {cancelButton && (
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            className="press rounded-full px-4 py-2 text-neutral-700 transition-[background-color,scale] duration-150 ease-out hover:bg-black/5 dark:text-neutral-200 dark:hover:bg-white/10"
          >
            Cancel
          </button>
        )}
        {alternative && (
          <button
            type="button"
            autoFocus={!cancelButton}
            onClick={alternative.onClick}
            className="press rounded-full bg-black/5 px-4 py-2 font-medium text-neutral-900 transition-[background-color,scale] duration-150 ease-out hover:bg-black/10 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
          >
            {alternative.label}
          </button>
        )}
        <button
          type="button"
          onClick={onConfirm}
          className="press rounded-full bg-rose-600 px-4 py-2 font-medium text-white transition-[background-color,scale] duration-150 ease-out hover:bg-rose-700"
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
