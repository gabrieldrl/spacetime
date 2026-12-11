import type { ReactNode } from "react";

/** One setting in a panel: its label (with an optional hint under it) on the left, its control on the right. */
export function Field({ label, hint, children }: { label: ReactNode; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <div>{label}</div>
        {hint && <div className="text-xs text-muted">{hint}</div>}
      </div>
      {children}
    </div>
  );
}

/** A worked-out value, in a field or next to a label: bold, with digits that line up. */
export function FieldValue({ children }: { children: ReactNode }) {
  return <span className="font-medium text-neutral-900 tabular-nums dark:text-white">{children}</span>;
}
