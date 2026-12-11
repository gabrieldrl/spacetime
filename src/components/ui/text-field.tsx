import type { ComponentProps } from "react";

/** A short line of text to type, such as a name, styled like `NumberField`. */
export function TextField({ className = "", ...props }: Omit<ComponentProps<"input">, "type">) {
  return (
    <input
      type="text"
      className={`focus-ring h-8 min-w-0 rounded-lg bg-black/5 px-2.5 font-medium text-neutral-900 placeholder:font-normal placeholder:text-muted dark:bg-white/10 dark:text-white ${className}`}
      {...props}
    />
  );
}
