import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";

/** A small native dropdown, styled to sit in a panel or bar. */
export function Select({ className = "", children, ...props }: ComponentProps<"select">) {
  return (
    <span className={`relative inline-flex items-center ${className}`}>
      <select
        className="focus-ring h-8 cursor-pointer field-sizing-content appearance-none rounded-lg bg-black/5 pr-6 pl-2 text-sm font-medium text-neutral-900 dark:bg-white/10 dark:text-white"
        {...props}
      >
        {children}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-1.5 size-3.5 text-muted" />
    </span>
  );
}
