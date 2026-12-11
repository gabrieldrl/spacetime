"use client";

import { formatNumber } from "@/lib/format";
import { useState } from "react";

/**
 * A number you can type: it shows `value` rounded to `digits`, keeps what you
 * type while you type it, and applies it on Enter or when you leave the field.
 * Escape puts it back.
 */
export function NumberField({
  label,
  value,
  digits,
  prefix,
  suffix,
  onCommit,
}: {
  /** What screen readers call the field. */
  label: string;
  value: number;
  digits: number;
  prefix?: string;
  suffix?: string;
  onCommit: (value: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    if (draft !== null) {
      const parsed = Number(draft.replace("\u2212", "-"));
      if (draft.trim() !== "" && Number.isFinite(parsed)) onCommit(parsed);
    }
    setDraft(null);
  };

  return (
    <label className="flex h-8 items-center gap-1 rounded-lg bg-black/5 px-2 focus-ring-within dark:bg-white/10">
      {prefix && <span className="text-muted italic">{prefix}</span>}
      <input
        aria-label={label}
        inputMode="decimal"
        value={draft ?? formatNumber(value, digits)}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
          if (event.key === "Escape") {
            setDraft(null);
            event.currentTarget.blur();
          }
        }}
        className="field-sizing-content min-w-11 bg-transparent text-right font-medium text-neutral-900 tabular-nums outline-none dark:text-white"
      />
      {suffix && <span className="text-muted">{suffix}</span>}
    </label>
  );
}
