import { useEffect, useEffectEvent } from "react";

/**
 * Keyboard shortcuts for the whole page, by lowercase `KeyboardEvent.key`
 * ("v", "escape", "backspace"), or with ⌘ (Ctrl off a Mac) held, "mod+z"
 * and "mod+shift+z". They're ignored with Alt held, while typing in a text
 * field, where the field has its own, and while a dialog is open.
 */
export function useShortcuts(shortcuts: Record<string, () => void>) {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.altKey || isBusy(event.target)) return;
    const key = event.key.toLowerCase();
    const run = shortcuts[event.metaKey || event.ctrlKey ? `mod+${event.shiftKey ? "shift+" : ""}${key}` : key];
    if (!run) return;
    event.preventDefault();
    run();
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
}

function isBusy(target: EventTarget | null) {
  if (target instanceof Element && target.closest("dialog")) return true;
  if (target instanceof HTMLTextAreaElement) return true;
  if (target instanceof HTMLElement && target.isContentEditable) return true;
  return target instanceof HTMLInputElement && !["checkbox", "radio", "range", "button"].includes(target.type);
}
