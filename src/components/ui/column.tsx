"use client";

import type { KeyboardEvent, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export type ColumnTab<T extends string> = { id: T; label: string; icon: LucideIcon };

/**
 * The left column: tabs along the top, then the chosen tab's heading (with
 * a short fact beside it) and its content, scrolling on its own. It's
 * always there; the tabs choose what it shows.
 */
export function Column<T extends string>({
  label,
  tabs,
  value,
  onChange,
  heading,
  subtitle,
  children,
}: {
  label: string;
  tabs: ColumnTab<T>[];
  value: T;
  onChange: (tab: T) => void;
  heading: string;
  subtitle?: ReactNode;
  children: ReactNode;
}) {
  // The arrow keys move between tabs, as in any tab list.
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const next = tabs[(tabs.findIndex((t) => t.id === value) + step + tabs.length) % tabs.length];
    onChange(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };

  return (
    <div className="flex h-full flex-col">
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="mx-3 mt-3 flex shrink-0 gap-1 rounded-xl bg-black/[0.04] p-1 dark:bg-white/5"
      >
        {tabs.map(({ id, label, icon: Icon }) => {
          const selected = id === value;
          return (
            <button
              key={id}
              id={`tab-${id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`panel-${id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(id)}
              className={`flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg text-sm font-medium transition-colors focus-ring ${
                selected
                  ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-white"
                  : "text-muted hover:text-neutral-900 dark:hover:text-white"
              }`}
            >
              <Icon className="size-4" strokeWidth={2} aria-hidden />
              {label}
            </button>
          );
        })}
      </div>
      <div
        id={`panel-${value}`}
        role="tabpanel"
        aria-labelledby={`tab-${value}`}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-5 pb-5 text-sm"
      >
        <header className="mb-3 flex items-baseline gap-2.5">
          <h1 className="text-base font-semibold text-neutral-900 dark:text-white">{heading}</h1>
          {subtitle && <span className="text-muted">{subtitle}</span>}
        </header>
        {children}
      </div>
    </div>
  );
}
