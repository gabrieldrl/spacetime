import type { ComponentProps } from "react";

/** A small round button with only an icon in it, so it must have a `label` for screen readers. */
export function IconButton({
  label,
  className = "",
  children,
  ...props
}: Omit<ComponentProps<"button">, "aria-label"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`press flex size-7 shrink-0 items-center justify-center rounded-full text-muted transition-[background-color,color,scale] duration-150 ease-out hover:bg-black/5 hover:text-neutral-900 dark:hover:bg-white/10 dark:hover:text-white ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
