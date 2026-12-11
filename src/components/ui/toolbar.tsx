"use client";

import { Check } from "lucide-react";
import { useId, useRef, type CSSProperties, type ReactNode } from "react";

/** A pill of controls over the diagram: along the bottom, below the time bar, or standing upright. */
export function Toolbar({
  label,
  orientation = "horizontal",
  children,
}: {
  label: string;
  orientation?: "horizontal" | "vertical";
  children: ReactNode;
}) {
  return (
    <div
      role="toolbar"
      aria-label={label}
      aria-orientation={orientation}
      className={`pointer-events-auto flex items-center gap-1 rounded-full border border-black/10 bg-white/90 p-1 shadow-sm backdrop-blur dark:border-white/10 dark:bg-neutral-900/90 ${orientation === "vertical" ? "flex-col" : ""}`}
    >
      {children}
    </div>
  );
}

/** Where a tooltip shows: above its button, or beside it in an upright toolbar. */
type TooltipSide = "top" | "bottom" | "left" | "right";

/** What a toolbar button is called, shown above it (or beside it) on hover or focus, with its shortcut. */
function Tooltip({ label, shortcut, side = "top" }: { label: string; shortcut?: string; side?: TooltipSide }) {
  const place = {
    top: "bottom-full left-1/2 mb-2.5 -translate-x-1/2",
    bottom: "top-full left-1/2 mt-2.5 -translate-x-1/2",
    left: "right-full top-1/2 mr-2.5 -translate-y-1/2",
    right: "left-full top-1/2 ml-2.5 -translate-y-1/2",
  }[side];
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute ${place} z-20 flex items-center gap-2 rounded-md bg-neutral-900 px-2 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-sm transition-opacity delay-0 group-hover/rail:opacity-100 group-hover/rail:delay-300 group-focus-visible/rail:opacity-100 dark:bg-white dark:text-neutral-900`}
    >
      {label}
      {shortcut && <kbd className="font-sans text-white/60 dark:text-neutral-500">{shortcut.toUpperCase()}</kbd>}
    </span>
  );
}

const BUTTON =
  "group/rail press relative flex size-9 shrink-0 items-center justify-center rounded-full transition-[background-color,color,scale] duration-150 ease-out focus-ring";
const IDLE = "text-neutral-600 hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/10";

/**
 * A round icon button in the toolbar. As a `radio` it's one of a group of
 * choices, filled when chosen; otherwise it's a toggle, tinted when on.
 */
export function ToolbarButton({
  role,
  active,
  label,
  shortcut,
  onClick,
  children,
}: {
  role?: "radio";
  active: boolean;
  label: string;
  shortcut?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  const on =
    role === "radio"
      ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
      : "bg-black/[0.07] text-neutral-900 ring-1 ring-muted ring-inset dark:bg-white/15 dark:text-white";
  return (
    <button
      type="button"
      role={role}
      {...(role === "radio" ? { "aria-checked": active } : { "aria-pressed": active })}
      aria-label={label}
      onClick={onClick}
      className={`${BUTTON} ${active ? on : IDLE}`}
    >
      {children}
      <Tooltip label={label} shortcut={shortcut} />
    </button>
  );
}

/** A toolbar button that does something once, rather than choosing or toggling. */
export function ToolbarAction({
  label,
  tone = "neutral",
  shortcut,
  tooltipSide,
  disabled,
  onClick,
  children,
}: {
  label: string;
  tone?: "neutral" | "danger";
  shortcut?: string;
  tooltipSide?: TooltipSide;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`${BUTTON} disabled:pointer-events-none disabled:opacity-40 ${
        tone === "danger"
          ? "text-neutral-600 hover:bg-rose-500/10 hover:text-rose-600 dark:text-neutral-300 dark:hover:text-rose-400"
          : IDLE
      }`}
    >
      {children}
      <Tooltip label={label} shortcut={shortcut} side={tooltipSide} />
    </button>
  );
}

export type MenuOption<T extends string> = { value: T; label: string; detail?: string };

/**
 * A toolbar button that opens a menu of choices above it, such as the units.
 * Its tooltip says what's chosen now. The menu is a native popover, so
 * clicking outside or pressing Escape closes it.
 */
export function ToolbarMenu<T extends string>({
  label,
  options,
  value,
  onChange,
  children,
}: {
  label: string;
  options: MenuOption<T>[];
  value: T;
  onChange: (value: T) => void;
  children: ReactNode;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const menu = useRef<HTMLDivElement>(null);
  const chosen = options.find((o) => o.value === value);
  const anchor = `--menu-${id}`;
  return (
    <>
      <button
        type="button"
        popoverTarget={`menu-${id}`}
        aria-haspopup="menu"
        aria-label={`${label}: ${chosen?.label ?? ""}`}
        className={`${BUTTON} ${IDLE}`}
        style={{ anchorName: anchor } as CSSProperties}
      >
        {children}
        <Tooltip label={`${label}: ${chosen?.label ?? ""}`} />
      </button>
      <div
        ref={menu}
        id={`menu-${id}`}
        popover="auto"
        role="menu"
        aria-label={label}
        style={{ positionAnchor: anchor, positionArea: "top span-right", positionTryFallbacks: "top span-left" } as CSSProperties}
        className="m-0 mb-2.5 w-60 rounded-xl border border-black/10 bg-white p-1 text-sm shadow-lg dark:border-white/10 dark:bg-neutral-900"
      >
        <p className="px-2.5 pt-1.5 pb-1 text-xs font-medium text-muted">{label}</p>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="menuitemradio"
            aria-checked={option.value === value}
            onClick={() => {
              onChange(option.value);
              menu.current?.hidePopover();
            }}
            className="flex w-full items-start gap-2 rounded-lg px-2.5 py-1.5 text-left text-neutral-800 focus-ring hover:bg-black/5 focus-visible:outline-offset-[-2px] dark:text-neutral-100 dark:hover:bg-white/10 dark:focus-visible:bg-white/10"
          >
            <span className="min-w-0 flex-1">
              <span className="block">{option.label}</span>
              {option.detail && <span className="block text-xs text-muted">{option.detail}</span>}
            </span>
            <Check
              aria-hidden
              className={`mt-0.5 size-4 shrink-0 ${option.value === value ? "opacity-100" : "opacity-0"}`}
            />
          </button>
        ))}
      </div>
    </>
  );
}

export function ToolbarDivider() {
  return <div aria-hidden className="mx-0.5 h-5 w-px shrink-0 bg-black/10 dark:bg-white/15" />;
}
