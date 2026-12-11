import type { ComponentProps } from "react";

/** A range input across its container, its track and thumb in `color`. */
export function Slider({ color, className = "", style, ...props }: Omit<ComponentProps<"input">, "type"> & { color?: string }) {
  return <input type="range" className={`w-full ${className}`} style={{ accentColor: color, ...style }} {...props} />;
}
