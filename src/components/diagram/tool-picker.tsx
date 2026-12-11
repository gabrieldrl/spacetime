import { Fragment } from "react";
import { ToolbarButton, ToolbarDivider } from "@/components/ui/toolbar";
import type { DiagramTool } from "./tool";

/** The diagram's tools as one set of toolbar choices, in groups split by dividers. */
export function ToolPicker({
  groups,
  active,
  onChange,
}: {
  groups: DiagramTool[][];
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div role="radiogroup" aria-label="Tool" className="flex items-center gap-1">
      {groups.map((group, i) => (
        <Fragment key={i}>
          {i > 0 && <ToolbarDivider />}
          {group.map(({ id, label, shortcut, icon: Icon }) => (
            <ToolbarButton
              key={id}
              role="radio"
              active={active === id}
              label={label}
              shortcut={shortcut}
              onClick={() => onChange(id)}
            >
              <Icon className="size-4" strokeWidth={2} aria-hidden />
            </ToolbarButton>
          ))}
        </Fragment>
      ))}
    </div>
  );
}
