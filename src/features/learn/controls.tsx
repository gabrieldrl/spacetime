import { CircleCheck, CircleX } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import type { Verdict } from "@/learn";

/** The one filled button in a step: Check, Continue, or drawing the solution. */
export function PrimaryButton({ type = "button", className = "", ...props }: ComponentProps<"button">) {
  return (
    <button
      type={type}
      className={`press inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-neutral-900 px-4 text-sm font-medium text-white transition-[opacity,scale] duration-150 ease-out hover:opacity-85 disabled:opacity-50 dark:bg-white dark:text-neutral-900 ${className}`}
      {...props}
    />
  );
}

/** A quiet underlined button, for hints and the solution. */
export function TextButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-sm font-medium text-muted underline decoration-neutral-300 underline-offset-4 hover:text-neutral-900 dark:decoration-neutral-600 dark:hover:text-white"
    >
      {children}
    </button>
  );
}

/** What a check said, in green when it's right. */
export function VerdictLine({ verdict }: { verdict: Verdict }) {
  return (
    <p
      className={`flex gap-2 animate-enter ${verdict.correct ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}
    >
      {verdict.correct ? (
        <CircleCheck className="mt-1 size-3.5 shrink-0" aria-hidden />
      ) : (
        <CircleX className="mt-1 size-3.5 shrink-0" aria-hidden />
      )}
      <span>{verdict.message}</span>
    </p>
  );
}
