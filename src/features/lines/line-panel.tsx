"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { Select } from "@/components/ui/select";
import { TextField } from "@/components/ui/text-field";
import { axisLabels, frameLongName, type Frame } from "@/engine/model/frame";
import type { Axis } from "@/lib/items";
import { isGalilean } from "@/lib/kinematics";
import { lineDisplayName, lineName, type GuideLine, type LightHeading } from "@/engine/model/line";

/**
 * The inspector for a line: its name, the event it goes through, and which
 * frame's axis it's parallel to, or light, which says what it means.
 */
export function LinePanel({
  line,
  color,
  points,
  frames,
  onChange,
  onDelete,
  onClose,
}: {
  line: GuideLine;
  color: string;
  /** Every point it could go through, by id and name. */
  points: { id: string; name: string }[];
  /** S and every other frame. */
  frames: Frame[];
  onChange: (change: Partial<GuideLine>) => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const name = lineDisplayName(line);
  const frame = frames.find((f) => f.id === line.frameId);
  const through = points.find((p) => p.id === line.through)?.name ?? "?";

  return (
    <Panel
      label={`Line ${name}`}
      title={name}
      subtitle="Line"
      swatch={color}
      onClose={onClose}
      className="w-80"
      footer={
        <Button tone="danger" onClick={onDelete}>
          <Trash2 className="size-4" aria-hidden />
          Delete {name}
        </Button>
      }
    >
      <div className="space-y-4">
        <Field label="Name">
          <TextField
            aria-label={`Name of ${lineName(line.n)}`}
            value={line.name ?? ""}
            placeholder={lineName(line.n)}
            onChange={(event) => onChange({ name: event.target.value })}
            className="w-40"
          />
        </Field>

        <Field label="Through">
          <Select aria-label="Through" value={line.through} onChange={(event) => onChange({ through: event.target.value })}>
            {points.map((point) => (
              <option key={point.id} value={point.id}>
                {point.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Parallel to">
          <Select
            aria-label="Parallel to"
            value={line.light ? `light:${line.light}` : `${line.frameId}:${line.axis}`}
            onChange={(event) => {
              const [first, second] = event.target.value.split(":");
              if (first === "light") onChange({ light: second as LightHeading });
              else onChange({ frameId: first, axis: second as Axis, light: undefined });
            }}
          >
            <optgroup label="Light">
              <option value="light:right">Light heading right (+x)</option>
              <option value="light:left">Light heading left (−x)</option>
            </optgroup>
            {frames.map((f) => {
              const labels = axisLabels(f.n);
              return (
                <optgroup key={f.id} label={frameLongName(f)}>
                  <option value={`${f.id}:time`}>{labels.time} axis</option>
                  <option value={`${f.id}:space`}>{labels.space} axis</option>
                </optgroup>
              );
            })}
          </Select>
        </Field>

        {line.light && (
          <p className="text-muted">
            The path of a light pulse through {through}, heading {line.light === "right" ? "towards +x" : "towards −x"}.{" "}
            {isGalilean()
              ? "In Galilean relativity light moves at c only in S; a moving frame measures it slower or faster."
              : "Light takes this path in every frame, at c."}
          </p>
        )}
        {frame && !line.light && (
          <p className="text-muted">
            {line.axis === "time" ? (
              <>
                The worldline of something at rest in <i>{frameLongName(frame)}</i> at {through}.
              </>
            ) : (
              <>
                Every event <i>{frameLongName(frame)}</i> says happens at the same time as {through}.
              </>
            )}
          </p>
        )}
      </div>
    </Panel>
  );
}
