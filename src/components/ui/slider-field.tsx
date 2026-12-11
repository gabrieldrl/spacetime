import { useId, type ComponentProps, type ReactNode } from "react";
import { FieldValue } from "./field";
import { Slider } from "./slider";

/** A slider across a panel, with its label and current value above it. */
export function SliderField({
  label,
  valueText,
  ...props
}: { label: ReactNode; valueText: ReactNode } & Omit<ComponentProps<typeof Slider>, "id">) {
  const id = useId();
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id}>{label}</label>
        <FieldValue>{valueText}</FieldValue>
      </div>
      <Slider id={id} {...props} />
    </div>
  );
}
