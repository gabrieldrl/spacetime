import type { ComponentProps } from "react";

const TONES = {
  neutral: "hover:bg-black/5 hover:text-neutral-900 dark:hover:bg-white/10 dark:hover:text-white",
  danger: "hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-400",
};

/** A quiet, full-width text button, as at the foot of a panel; `danger` turns it red on hover. */
export function Button({
  tone = "neutral",
  className = "",
  ...props
}: ComponentProps<"button"> & { tone?: keyof typeof TONES }) {
  return (
    <button
      type="button"
      className={`press flex w-full items-center justify-center gap-2 rounded-full py-2 text-muted transition-[background-color,color,scale] duration-150 ease-out ${TONES[tone]} ${className}`}
      {...props}
    />
  );
}
