"use client";

import { ImageDown, Orbit, RulerDimensionLine, Trash2 } from "lucide-react";
import { download, svgToPng } from "@/components/diagram/export-png";
import { useCallback, useState, type ReactNode } from "react";
import { DiagramCanvas } from "@/components/diagram/diagram-canvas";
import { LightRaysIcon, UnitTicksIcon } from "@/components/diagram/diagram-icons";
import { ToolPicker } from "@/components/diagram/tool-picker";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Toast } from "@/components/ui/toast";
import { Toolbar, ToolbarAction, ToolbarButton, ToolbarDivider, ToolbarMenu } from "@/components/ui/toolbar";
import {
  describeLine,
  eventAt,
  eventById,
  frameById,
  isSelected,
  lineColor,
  lineGeometry,
  lineRefName,
  nameOf,
  observerOf,
  placeAt,
  resolve,
  snapLines,
  type Scene,
} from "@/engine";
import { eventDisplayName } from "@/engine/model/event";
import { FRAME_S, frameColor, frameLongName, primes, readoutLabels, type Frame } from "@/engine/model/frame";
import { deltaNames, separation, type Measurement } from "@/engine/model/measurement";
import { EventPanel } from "@/features/events/event-panel";
import { eventSceneItems } from "@/features/events/event-scene-items";
import { EventsLayer, type GuideFrame } from "@/features/events/events-layer";
import { LightFromEvent } from "@/features/events/light-from-event";
import { usePlaceEventTool } from "@/features/events/use-place-event-tool";
import { FrameAxes, FramesLayer } from "@/features/frames/frame-axes";
import { FramePanel } from "@/features/frames/frame-panel";
import { frameSceneItems } from "@/features/frames/frame-scene-items";
import { usePlaceFrameTool } from "@/features/frames/use-place-frame-tool";
import { LIGHT_COLOR, LightLines } from "@/features/light/light-lines";
import { LinePanel } from "@/features/lines/line-panel";
import { lineSceneItems } from "@/features/lines/line-scene-items";
import { LinesLayer } from "@/features/lines/lines-layer";
import { lineTool } from "@/features/lines/use-line-tool";
import { MeasurementPanel } from "@/features/measurements/measurement-panel";
import { measurementSceneItems } from "@/features/measurements/measurement-scene-items";
import { MeasurementsLayer } from "@/features/measurements/measurements-layer";
import { useMeasureTool } from "@/features/measurements/use-measure-tool";
import { ComponentsPanel } from "@/features/scene/components-panel";
import type { SceneItem } from "@/features/scene/scene-item";
import { ThemeButton } from "@/features/theme/theme-button";
import { useTheme } from "@/features/theme/use-theme";
import { SimultaneityLine } from "@/features/time/simultaneity-line";
import { TimeBar } from "@/features/time/time-bar";
import { selectTool } from "@/features/tools/select-tool";
import { usePanTool } from "@/features/tools/use-pan-tool";
import { useElementSize } from "@/hooks/use-element-size";
import { usePersistentState } from "@/hooks/use-persistent-state";
import { useShortcuts } from "@/hooks/use-shortcuts";
import { useActions, useHistory, usePlayback, useWorld } from "@/hooks/use-world";
import { HistoryControl } from "./history-control";
import type { ItemKind, ItemRef } from "@/lib/items";
import type { Relativity } from "@/lib/kinematics";
import { NOUNS, count, listOf } from "@/lib/plural";
import { UNIT_SYSTEMS, formatLength, type UnitSystem } from "@/lib/units";
import { UNIT } from "@/lib/viewport";
import { ZoomControl } from "./zoom-control";

/** What the clear button and its dialog say, when clearing means something else, such as starting a problem again. */
export type ClearCopy = { action: string; title: string; confirm: string; body: ReactNode };

/**
 * The diagram and everything on and around it: the canvas, the components
 * list, the inspector, time and the toolbar. It's a view of the world:
 * everything it shows comes from `useWorld`, and everything it changes goes
 * through `useActions`. It knows nothing of Learn; the shell passes in
 * what to put over the canvas.
 */
/** How much one press of zoom in or out zooms by. */
const ZOOM_STEP = 1.25;

export function Workspace({
  header,
  banner,
  clearCopy,
  onClear,
  exportName,
}: {
  /** Shown top right, above the inspector, such as the world's name. */
  header?: ReactNode;
  /** Shown at the top of the canvas, such as which problem this is. */
  banner?: ReactNode;
  clearCopy?: ClearCopy;
  onClear: () => void;
  /** What a picture of the diagram is called when it's saved, without ".png". */
  exportName: string;
}) {
  const world = useWorld();
  const act = useActions();
  const history = useHistory();
  usePlayback();
  const { scene, clock, settings, view } = world;

  const [ref, size] = useElementSize<HTMLDivElement>();
  // How you like to see the diagram: preferences, the same in every world.
  const [showLight, setShowLight] = usePersistentState("light", false);
  const [showUnits, setShowUnits] = usePersistentState("units", true);
  const theme = useTheme();
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);

  /** Saves the diagram, as it's shown, as a PNG. */
  const exportPng = async () => {
    const svg = ref.current?.querySelector<SVGSVGElement>("svg[role=img]");
    if (!svg) return;
    setExportFailed(false);
    try {
      const background = getComputedStyle(ref.current!.parentElement ?? ref.current!).backgroundColor;
      download(await svgToPng(svg, background), `${exportName.replace(/[\\/:*?"<>|]+/g, "-").trim() || "Spacetime diagram"}.png`);
    } catch {
      setExportFailed(true);
    }
  };
  // The last delete, so it can be undone.
  const [undo, setUndo] = useState<{ message: string; before: Scene } | null>(null);
  const dismissUndo = useCallback(() => setUndo(null), []);

  // The frame time is kept in, and things are measured in.
  const observer = observerOf(world);
  const observerLabels = readoutLabels(observer.n);
  const resolveItem = (item: ItemRef) => resolve(scene, item, observer, clock.tau);
  const selected = (item: ItemRef) => isSelected(world, item);

  // The tools, in the toolbar's order. A tool that adds something selects it and hands back to the arrow.
  const pan = usePanTool({ offset: view.pan, onPan: act.setPan });

  const zoomIn = () => act.zoomBy(ZOOM_STEP);
  const zoomOut = () => act.zoomBy(1 / ZOOM_STEP);
  const resetView = () => act.setZoom(1, { x: 0, y: 0 });
  const select = selectTool({ onSelect: act.select, onClear: () => act.select(null) });
  const added = (item: ItemRef) => {
    act.select(item);
    chooseTool(select.id);
  };
  const placeFrame = usePlaceFrameTool({
    frames: scene.frames,
    onPlace: (origin) => added({ kind: "frame", id: act.placeFrame(origin) }),
  });
  const placeEvent = usePlaceEventTool({
    events: scene.events,
    snapLines: snapLines(scene),
    positionOf: (place) => placeAt(scene, place),
    onPlace: (place) => added({ kind: "event", id: act.placeEvent(place) }),
  });
  const drawLine = lineTool((eventId) => added({ kind: "line", id: act.drawLine(eventId) }));
  const measure = useMeasureTool({
    resolve: resolveItem,
    onMeasure: (a, b) => added({ kind: "measurement", id: act.measure(a, b) }),
  });
  const toolGroups = [[select, pan], [placeFrame, placeEvent, drawLine], [measure]];
  const tools = toolGroups.flat();
  const [toolId, setToolId] = useState(select.id);
  const tool = tools.find((t) => t.id === toolId) ?? select;

  const chooseTool = (id: string) => {
    if (id !== tool.id) tool.onDeactivate?.();
    setToolId(id);
  };

  /** What clicking a `kind` of thing on the graph does with the current tool, if anything. */
  const pickFor = (kind: ItemKind) => (tool.picks?.includes(kind) ? tool.onPickItem : undefined);

  const remove = (item: ItemRef) => {
    const name = item.kind === "measurement" ? `Measurement ${nameOf(scene, item)}` : nameOf(scene, item);
    const { removed, before } = act.remove(item);
    const withIt = [
      ...(removed.lines ? [count(removed.lines, NOUNS.line)] : []),
      ...(removed.measurements ? [count(removed.measurements, NOUNS.measurement)] : []),
    ];
    setUndo({ message: withIt.length ? `${name} deleted, with ${listOf(withIt)}` : `${name} deleted`, before });
  };

  // What clearing would remove, for the dialog: "2 frames, 8 events and 1 measurement".
  const contents = (
    [
      [scene.frames.length, NOUNS.frame],
      [scene.events.length, NOUNS.event],
      [scene.lines.length, NOUNS.line],
      [scene.measurements.length, NOUNS.measurement],
    ] as const
  ).flatMap(([n, noun]) => (n ? [count(n, noun)] : []));
  const clear: ClearCopy = clearCopy ?? {
    action: "Clear diagram",
    title: "Clear the diagram?",
    confirm: "Clear diagram",
    body: contents.length
      ? `This deletes ${listOf(contents)}, and resets the time and view. You can’t undo this.`
      : "The diagram is empty. This resets the time and view.",
  };

  const readingOf = (m: Measurement) => {
    const from = resolveItem(m.a);
    const to = resolveItem(m.b);
    return from && to ? `${deltaNames(primes(observer.n)).dx} ${formatLength(separation(observer, from, to).dx)}` : null;
  };

  // The selected event, if any, and where it is, to draw the light leaving it.
  const selectedEvent = view.selection?.kind === "event" ? eventById(scene, view.selection.id) : undefined;
  const selectedEventAt = selectedEvent && selectedEvent.visible ? eventAt(scene, selectedEvent) : null;

  // Everything on the diagram, for the components panel.
  const items: SceneItem[] = [
    ...frameSceneItems(scene.frames),
    ...eventSceneItems(scene.events, (e) => eventAt(scene, e)),
    ...lineSceneItems(scene.lines, (l) => lineColor(scene, l), (l) => describeLine(scene, l)),
    ...measurementSceneItems(scene.measurements, (item) => nameOf(scene, item), readingOf),
  ];

  useShortcuts({
    ...Object.fromEntries(tools.flatMap((t) => (t.shortcut ? [[t.shortcut, () => chooseTool(t.id)]] : []))),
    escape: () => (tool.id === select.id ? act.select(null) : chooseTool(select.id)),
    delete: () => view.selection && remove(view.selection),
    backspace: () => view.selection && remove(view.selection),
    " ": act.togglePlaying,
    "=": zoomIn,
    "+": zoomIn,
    "-": zoomOut,
    "0": resetView,
    "mod+z": history.undo,
    "mod+shift+z": history.redo,
    "mod+y": history.redo,
  });

  const allFrames = [FRAME_S, ...scene.frames];

  // The frames whose axes points show their coordinates on: S, and every frame shown.
  const guideFrames: GuideFrame[] = allFrames
    .filter((f) => f.visible)
    .map((f) => ({ id: f.id, frame: f, color: frameColor(f.n), labels: readoutLabels(f.n) }));

  return (
    <div ref={ref} className="relative size-full overflow-hidden">
      {size && (
        <DiagramCanvas
          view={{
            ...size,
            origin: { x: size.width / 2 + view.pan.x, y: size.height / 2 + view.pan.y },
            unit: UNIT * view.zoom,
          }}
          tool={tool}
          title="Spacetime diagram"
          onScroll={(by) => act.panBy({ x: -by.x, y: -by.y })}
          onZoom={(factor, at) => act.zoomBy(factor, { x: at.x - size.width / 2, y: at.y - size.height / 2 })}
        >
          {showLight && <LightLines />}
          <SimultaneityLine frame={observer} tau={clock.tau} color={frameColor(observer.n)} timeLabel={observerLabels.time} />
          <FrameAxes frame={FRAME_S} showOrigin={false} ticks={showUnits ? "numbers" : "none"} />
          <FramesLayer
            frames={scene.frames}
            showUnits={showUnits}
            observer={observer}
            observerLabels={observerLabels}
            tau={clock.tau}
            isSelected={selected}
            onPick={pickFor("frame")}
          />
          <LinesLayer
            lines={scene.lines}
            geometryOf={(l) => lineGeometry(scene, l)}
            colorOf={(l) => lineColor(scene, l)}
            isSelected={selected}
            onPick={pickFor("line")}
          />
          <MeasurementsLayer
            measurements={scene.measurements}
            resolve={resolveItem}
            observer={observer}
            primes={primes(observer.n)}
            isSelected={selected}
            onPick={pickFor("measurement")}
          />
          {selectedEvent && selectedEventAt && (
            <LightFromEvent
              name={eventDisplayName(selectedEvent)}
              at={selectedEventAt}
              frames={scene.frames.filter((f) => f.visible)}
            />
          )}
          <EventsLayer
            events={scene.events}
            positionOf={(e) => eventAt(scene, e)}
            guideFrames={guideFrames}
            isSelected={selected}
            onPick={pickFor("event")}
          />
        </DiagramCanvas>
      )}

      <div className="pointer-events-none absolute top-4 bottom-36 left-4 flex flex-col items-start overflow-y-auto overscroll-contain">
        <ComponentsPanel
          items={items}
          isSelected={selected}
          onSelect={act.select}
          onToggleVisible={(item) => act.setVisible(item, !item.visible)}
          empty="Nothing on the diagram yet. Add a frame of reference (F) or an event (P) from the toolbar."
        />
      </div>

      {banner && <div className="pointer-events-none absolute inset-x-0 top-4 flex justify-center px-72">{banner}</div>}

      <div className="pointer-events-none absolute top-4 right-4 bottom-36 flex flex-col items-end gap-3 overflow-y-auto overscroll-contain">
        <div className="flex items-center gap-2">
          <Toolbar label="Export">
            <ToolbarAction label="Save as PNG" tooltipSide="bottom" onClick={exportPng}>
              <ImageDown className="size-4" strokeWidth={2} aria-hidden />
            </ToolbarAction>
          </Toolbar>
          {header}
        </div>
        {inspector()}
      </div>

      <div className="pointer-events-none absolute bottom-4 left-4">
        <HistoryControl canUndo={history.canUndo} canRedo={history.canRedo} onUndo={history.undo} onRedo={history.redo} />
      </div>

      <div className="pointer-events-none absolute right-4 bottom-4">
        <ZoomControl zoom={view.zoom} onZoomIn={zoomIn} onZoomOut={zoomOut} onReset={resetView} />
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-4 flex flex-col items-center gap-3 px-4">
        <div role="status" className="contents">
          {exportFailed && (
            <Toast
              message="The picture couldn’t be saved."
              actionLabel="Try again"
              onAction={exportPng}
              onDismiss={() => setExportFailed(false)}
            />
          )}
          {undo && (
          <Toast
            message={undo.message}
            actionLabel="Undo"
            onAction={() => {
              act.restoreScene(undo.before);
              setUndo(null);
            }}
            onDismiss={dismissUndo}
          />
          )}
        </div>
        <TimeBar
          frames={allFrames.map((f) => ({ id: f.id, name: frameLongName(f) }))}
          observerId={observer.id}
          onObserverChange={act.setObserver}
          timeLabel={observerLabels.time}
          tau={clock.tau}
          onTauChange={act.setTime}
          range={clock.range}
          onRangeChange={act.setRange}
          playing={clock.playing}
          onTogglePlay={act.togglePlaying}
        />
        <Toolbar label="Diagram">
          <ToolPicker
            groups={toolGroups}
            active={tool.id}
            // Clicking the active tool again goes back to the arrow.
            onChange={(id) => chooseTool(id === tool.id ? select.id : id)}
          />
          <ToolbarDivider />
          <ToolbarButton active={showLight} label="Light rays" onClick={() => setShowLight(!showLight)}>
            <LightRaysIcon className="size-4" style={showLight ? { color: LIGHT_COLOR } : undefined} aria-hidden />
          </ToolbarButton>
          <ToolbarButton active={showUnits} label="Unit ticks" onClick={() => setShowUnits(!showUnits)}>
            <UnitTicksIcon className="size-4" aria-hidden />
          </ToolbarButton>
          <ToolbarDivider />
          <ToolbarMenu
            label="Relativity"
            value={settings.relativity}
            onChange={(value: Relativity) => act.setRelativity(value)}
            options={[
              { value: "special", label: "Special relativity", detail: "The Lorentz transformation: light has the same speed for everyone" },
              { value: "galilean", label: "Galilean relativity", detail: "Everyday intuition: time is the same for everyone" },
            ]}
          >
            <Orbit className="size-4" strokeWidth={2} aria-hidden />
          </ToolbarMenu>
          <ToolbarMenu
            label="Units"
            value={settings.units}
            onChange={(value: UnitSystem["id"]) => act.setUnits(value)}
            options={UNIT_SYSTEMS.map((system) => ({ value: system.id, label: system.label }))}
          >
            <RulerDimensionLine className="size-4" strokeWidth={2} aria-hidden />
          </ToolbarMenu>
          <ToolbarDivider />
          <ThemeButton {...theme} />
          <ToolbarAction label={clear.action} tone="danger" onClick={() => setConfirmingClear(true)}>
            <Trash2 className="size-4" strokeWidth={2} aria-hidden />
          </ToolbarAction>
        </Toolbar>
      </div>

      <ConfirmDialog
        open={confirmingClear}
        title={clear.title}
        confirmLabel={clear.confirm}
        onConfirm={onClear}
        onCancel={() => setConfirmingClear(false)}
      >
        {clear.body}
      </ConfirmDialog>
    </div>
  );

  /** The inspector for whatever's selected. */
  function inspector() {
    const item = view.selection;
    if (!item) return null;
    const close = () => act.select(null);
    const onDelete = () => remove(item);

    if (item.kind === "frame") {
      const frame = scene.frames.find((f) => f.id === item.id);
      return (
        frame && (
          <FramePanel
            frame={frame}
            onChange={(change) => act.updateFrame(frame.id, change)}
            onDelete={onDelete}
            onClose={close}
          />
        )
      );
    }
    if (item.kind === "event") {
      const event = eventById(scene, item.id);
      if (!event) return null;
      const at = eventAt(scene, event);
      return (
        <EventPanel
          event={event}
          at={at}
          crossing={
            event.place.type === "intersection"
              ? [lineRefName(scene, event.place.a), lineRefName(scene, event.place.b)]
              : null
          }
          frames={scene.frames}
          observer={{ frame: observer, name: frameLongName(observer), timeLabel: observerLabels.time }}
          onChange={(change) => act.updateEvent(event.id, change)}
          onDetach={() => at && act.updateEvent(event.id, { place: { type: "free", at } })}
          onDelete={onDelete}
          onClose={close}
        />
      );
    }
    if (item.kind === "line") {
      const line = scene.lines.find((l) => l.id === item.id);
      return (
        line && (
          <LinePanel
            line={line}
            color={lineColor(scene, line)}
            points={scene.events.map((e) => ({ id: e.id, name: eventDisplayName(e) }))}
            frames={allFrames}
            onChange={(change) => act.updateLine(line.id, change)}
            onDelete={onDelete}
            onClose={close}
          />
        )
      );
    }
    const measurement = scene.measurements.find((m) => m.id === item.id);
    const from = measurement && resolveItem(measurement.a);
    const to = measurement && resolveItem(measurement.b);
    return (
      measurement &&
      from &&
      to && (
        <MeasurementPanel
          name={nameOf(scene, item)}
          from={from}
          to={to}
          observer={observer}
          observerName={frameLongName(observer)}
          primes={primes(observer.n)}
          movingEnds={measurement.a.kind === "frame" || measurement.b.kind === "frame"}
          ends={[nameOf(scene, measurement.a), nameOf(scene, measurement.b)]}
          endFrames={
            [measurement.a, measurement.b].map((end) =>
              end.kind === "frame" ? (frameById(scene, end.id) ?? null) : null,
            ) as [Frame | null, Frame | null]
          }
          frames={allFrames.map((f) => ({ id: f.id, name: frameLongName(f), frame: f }))}
          onDelete={onDelete}
          onClose={close}
        />
      )
    );
  }
}
