import { ToolbarAction } from "@/components/ui/toolbar";
import type { useTheme } from "./use-theme";

/** A toolbar button showing the theme now; it's named for what a click does, moving on to the next. */
export function ThemeButton({ theme, next, cycle }: ReturnType<typeof useTheme>) {
  const Icon = theme.icon;
  return (
    <ToolbarAction label={next.switchTo} onClick={cycle}>
      <Icon className="size-4" strokeWidth={2} aria-hidden />
    </ToolbarAction>
  );
}
