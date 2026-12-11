import { Pause, Play, RotateCcw } from "lucide-react";
import { FieldValue } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { NumberField } from "@/components/ui/number-field";
import { Select } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { formatTime, fromTime, toTime } from "@/lib/units";
import type { TimeRange } from "@/engine";

/**
 * The bar for time: play or pause, scrub between the two ends of the range
 * (each can be typed, in whole units), go back to 0, and pick which frame's
 * time to keep. Each frame's object moves up its time axis with it,
 * and measurements are made at that frame's "now".
 */

// Play and pause cross-fade in place; without reduced motion, they also scale and blur.
const SWAP =
  "size-4 [grid-area:1/1] transition-[opacity,filter,scale] duration-300 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:scale-100 motion-reduce:blur-none";
const SHOWN = "scale-100 opacity-100 blur-none";
const HIDDEN = "scale-[0.25] opacity-0 blur-[4px]";

export function TimeBar({
  frames,
  observerId,
  onObserverChange,
  timeLabel,
  tau,
  onTauChange,
  range,
  onRangeChange,
  playing,
  onTogglePlay,
}: {
  frames: { id: string; name: string }[];
  observerId: string;
  onObserverChange: (id: string) => void;
  timeLabel: string;
  tau: number;
  onTauChange: (tau: number) => void;
  range: TimeRange;
  onRangeChange: (range: TimeRange) => void;
  playing: boolean;
  onTogglePlay: () => void;
}) {
  return (
    <div className="pointer-events-auto flex max-w-full items-center justify-center gap-2 rounded-full border border-black/10 bg-white/90 py-1.5 pr-2 pl-1.5 text-sm text-neutral-700 shadow-sm backdrop-blur dark:border-white/10 dark:bg-neutral-900/90 dark:text-neutral-200">
      <IconButton label={playing ? "Pause (Space)" : "Play (Space)"} onClick={onTogglePlay} className="size-9">
        <span className="grid place-items-center">
          <Pause className={`${SWAP} ${playing ? SHOWN : HIDDEN}`} aria-hidden />
          <Play className={`${SWAP} ${playing ? HIDDEN : SHOWN}`} aria-hidden />
        </span>
      </IconButton>
      <IconButton label="Reset time to 0" onClick={() => onTauChange(0)}>
        <RotateCcw className="size-3.5" aria-hidden />
      </IconButton>
      <NumberField
        label={`Earliest time, ${timeLabel}`}
        value={toTime(range.from)}
        digits={0}
        onCommit={(from) => onRangeChange({ ...range, from: fromTime(Math.round(from)) })}
      />
      <Slider
        aria-label={`Time, ${timeLabel}`}
        min={range.from}
        max={range.to}
        step={0.01}
        value={tau}
        onChange={(event) => onTauChange(Number(event.target.value))}
        className="w-40"
        color="var(--color-neutral-500)"
      />
      <NumberField
        label={`Latest time, ${timeLabel}`}
        value={toTime(range.to)}
        digits={0}
        onCommit={(to) => onRangeChange({ ...range, to: fromTime(Math.round(to)) })}
      />
      <span className="min-w-20 text-right whitespace-nowrap">
        <FieldValue>
          <span className="italic">{timeLabel}</span> {formatTime(tau)}
        </FieldValue>
      </span>
      <label className="flex items-center gap-1.5 pl-1 whitespace-nowrap">
        <span className="text-muted">Time in</span>
        <Select aria-label="Time in" value={observerId} onChange={(event) => onObserverChange(event.target.value)}>
          {frames.map((frame) => (
            <option key={frame.id} value={frame.id}>
              {frame.name}
            </option>
          ))}
        </Select>
      </label>
    </div>
  );
}
