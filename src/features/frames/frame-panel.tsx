"use client";

import { Why } from "@/features/learn/why";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldValue } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { Panel } from "@/components/ui/panel";
import { SliderField } from "@/components/ui/slider-field";
import { TextField } from "@/components/ui/text-field";
import { isGalilean } from "@/lib/kinematics";
import { fromTime, timeSymbol, toTime, units } from "@/lib/units";
import { MAX_BETA, angleOf, betaOf, clampBeta, gammaOf } from "@/lib/relativity";
import { frameColor, frameDisplayName, frameName, type Frame, type FrameChange } from "@/engine/model/frame";

/**
 * The inspector for a frame: its name (it's also the object at rest at its
 * origin, so it can be "Ship A"), how fast it moves relative to S (as v/c, or as
 * the angle its axes tilt by, tan θ = v/c), its Lorentz factor, and the
 * event its origin is at, in S's coordinates.
 */
export function FramePanel({
  frame,
  onChange,
  onDelete,
  onClose,
}: {
  frame: Frame;
  onChange: (change: FrameChange) => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const primed = frameName(frame.n);
  const name = frameDisplayName(frame);
  const renamed = name !== primed;
  const color = frameColor(frame.n);

  return (
    <Panel
      label={`Frame ${name}`}
      title={renamed ? name : <span className="italic">{name}</span>}
      subtitle={renamed ? <>Frame <i>{primed}</i></> : "Frame of reference"}
      swatch={color}
      onClose={onClose}
      className="w-72"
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
            aria-label={`Name of ${primed}`}
            value={frame.name ?? ""}
            placeholder={primed}
            onChange={(event) => onChange({ name: event.target.value })}
            className="w-36"
          />
        </Field>

        <SliderField
          label="Velocity relative to S"
          valueText={
            <NumberField
              label="Velocity as a fraction of c"
              value={frame.beta}
              digits={2}
              suffix="c"
              onCommit={(beta) => onChange({ beta: clampBeta(beta) })}
            />
          }
          min={-MAX_BETA}
          max={MAX_BETA}
          step={0.01}
          value={frame.beta}
          onChange={(event) => onChange({ beta: Number(event.target.value) })}
          color={color}
        />

        <Field label="Angle θ" hint="tan θ = v/c">
          <NumberField
            label="Angle θ in degrees"
            value={angleOf(frame.beta)}
            digits={1}
            suffix="°"
            onCommit={(degrees) => onChange({ beta: betaOf(degrees) })}
          />
        </Field>

        <Why concept="gamma">
          {(why) => (
            <Field
              label={
                <>
                  Lorentz factor γ{why}
                </>
              }
              hint={isGalilean() ? "Always 1 in Galilean relativity" : undefined}
            >
              <FieldValue>{gammaOf(frame.beta).toFixed(3)}</FieldValue>
            </Field>
          )}
        </Why>

        <Field label="Origin" hint={units().length ? `In S, in ${units().length} and ${units().time}` : "In S"}>
          <div className="flex items-center gap-1.5">
            <NumberField
              label="Origin x"
              prefix="x"
              value={frame.origin.x}
              digits={1}
              onCommit={(x) => onChange({ origin: { ...frame.origin, x } })}
            />
            <NumberField
              label={`Origin ${timeSymbol("")}`}
              prefix={timeSymbol("")}
              value={toTime(frame.origin.ct)}
              digits={1}
              onCommit={(t) => onChange({ origin: { ...frame.origin, ct: fromTime(t) } })}
            />
          </div>
        </Field>
      </div>
    </Panel>
  );
}
