import { Check } from "lucide-react";
import type { ComponentProps, CSSProperties } from "react";

/**
 * A round checkbox: a real checkbox for the keyboard and screen readers,
 * drawn as a circle that fills with `color` (and shows a tick) when checked.
 * Put it inside a `<label>` with its text.
 */
export function Checkbox({
  color = "var(--color-neutral-500)",
  className = "",
  ...props
}: Omit<ComponentProps<"input">, "type"> & { color?: string }) {
  return (
    <span className={`relative inline-flex size-[18px] shrink-0 ${className}`} style={{ "--checkbox-color": color } as CSSProperties}>
      <input type="checkbox" className="peer absolute inset-0 size-full cursor-pointer opacity-0" {...props} />
      <span
        aria-hidden
        className="pointer-events-none flex size-full items-center justify-center rounded-full border-[1.5px] border-neutral-400 text-white transition-colors peer-checked:border-(--checkbox-color) peer-checked:bg-(--checkbox-color) peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--ring) dark:border-neutral-500 [&>svg]:scale-50 [&>svg]:opacity-0 [&>svg]:transition-[opacity,scale] [&>svg]:duration-150 [&>svg]:ease-out motion-reduce:[&>svg]:scale-100 peer-checked:[&>svg]:scale-100 peer-checked:[&>svg]:opacity-100"
      >
        <Check className="size-3" strokeWidth={3.5} />
      </span>
    </span>
  );
}
