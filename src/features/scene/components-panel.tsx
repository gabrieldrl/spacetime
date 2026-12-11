import { Eye, EyeOff } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { Panel } from "@/components/ui/panel";
import type { SceneItem } from "./scene-item";

/**
 * Everything on the diagram, listed: click one to select it (and open it in
 * the inspector), or use its eye to show or hide it on the graph.
 */
export function ComponentsPanel({
  items,
  isSelected,
  onSelect,
  onToggleVisible,
  empty,
}: {
  items: SceneItem[];
  isSelected: (item: SceneItem) => boolean;
  onSelect: (item: SceneItem) => void;
  onToggleVisible: (item: SceneItem) => void;
  /** What to say when there's nothing on the diagram yet. */
  empty: string;
}) {
  return (
    <Panel label="Components" title="Components" compact appear={false} className="w-64">
      {items.length === 0 ? (
        <p className="px-2 pb-2 text-muted">{empty}</p>
      ) : (
        <ul className="space-y-0.5">
          {items.map((item) => {
            const selected = isSelected(item);
            return (
              <li
                key={`${item.kind}-${item.id}`}
                className={`flex items-center rounded-lg pr-1 transition-colors ${
                  selected ? "bg-black/5 ring-1 ring-muted ring-inset dark:bg-white/10" : "hover:bg-black/[0.03] dark:hover:bg-white/5"
                }`}
              >
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelect(item)}
                  className={`flex min-w-0 flex-1 items-center gap-2.5 py-2 pl-2 text-left ${item.visible ? "" : "opacity-45"}`}
                >
                  <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: item.color }} />
                  <span title={item.label} className="min-w-0 truncate font-medium text-neutral-900 dark:text-white">
                    {item.name}
                  </span>
                  {item.detail && <span className="shrink-0 text-muted tabular-nums">{item.detail}</span>}
                </button>
                <IconButton
                  label={`${item.visible ? "Hide" : "Show"} ${item.label}`}
                  onClick={() => onToggleVisible(item)}
                >
                  {item.visible ? <Eye className="size-4" aria-hidden /> : <EyeOff className="size-4" aria-hidden />}
                </IconButton>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
