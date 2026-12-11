import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isGalilean } from "@/lib/kinematics";
import { toFrame } from "@/lib/lorentz";
import { MAX_ZOOM, MIN_ZOOM, panZoomedAt, toEvent, UNIT } from "@/lib/viewport";
import {
  activitySpace,
  addWorld,
  byRecent,
  copyWorld,
  defaultLibrary,
  MAIN_WORLD_ID,
  newWorldEntry,
  removeWorld,
  renameWorld,
  touchWorld,
  worldName,
  worldSpace,
  bindActions,
  clearSpace,
  commands,
  createWorld,
  createWorldStore,
  eventAt,
  eventById,
  loadWorld,
  saveWorld,
  STORAGE_PREFIX,
  createHistory,
  MERGE_WITHIN,
  type KeyValueStorage,
} from "@/engine";

const ids = () => {
  let n = 0;
  return () => `id${++n}`;
};
const memoryStorage = (): KeyValueStorage & { map: Map<string, string> } => {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
    keys: () => [...map.keys()],
  };
};
const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

describe("the world", () => {
  it("starts from a seed, with defaults for the rest", () => {
    const world = createWorld({ settings: { units: "ly" }, clock: { tau: 3 } });
    assert.equal(world.settings.units, "ly");
    assert.equal(world.settings.relativity, "special");
    assert.equal(world.clock.tau, 3);
    assert.deepEqual(world.clock.range, { from: -20, to: 20 });
    assert.deepEqual(world.scene.frames, []);
  });

  it("leaves the old world as it was when a command makes the next", () => {
    const before = createWorld();
    const after = commands.setTime(before, 5);
    assert.equal(before.clock.tau, 0);
    assert.equal(after.clock.tau, 5);
  });
});

describe("undo and redo", () => {
  const setup = () => {
    let time = 0;
    const store = createWorldStore(createWorld());
    const history = createHistory(store, () => time);
    const act = bindActions(store, ids());
    return { store, history, act, wait: (ms: number) => (time += ms) };
  };

  it("undoes and redoes what's on the diagram, a step at a time", () => {
    const { store, history, act, wait } = setup();
    assert.equal(history.canUndo(), false);
    act.placeEvent({ type: "free", at: { x: 1, ct: 1 } });
    wait(1000);
    act.placeFrame({ x: 0, ct: 0 });
    history.undo();
    assert.equal(store.get().scene.frames.length, 0);
    assert.equal(store.get().scene.events.length, 1);
    history.undo();
    assert.equal(store.get().scene.events.length, 0);
    assert.equal(history.canUndo(), false);
    history.redo();
    history.redo();
    assert.equal(store.get().scene.frames.length, 1);
    assert.equal(history.canRedo(), false);
  });

  it("makes changes in quick succession, such as a drag, one step", () => {
    const { store, history, act, wait } = setup();
    const id = act.placeFrame({ x: 0, ct: 0 });
    wait(1000);
    for (const beta of [0.1, 0.2, 0.3, 0.4]) {
      act.updateFrame(id, { beta });
      wait(MERGE_WITHIN / 4);
    }
    history.undo();
    assert.equal(store.get().scene.frames[0].beta, 0.5);
  });

  it("leaves the view and time alone, and forgets redo after a new change", () => {
    const { store, history, act, wait } = setup();
    const id = act.placeEvent({ type: "free", at: { x: 1, ct: 1 } });
    act.select({ kind: "event", id });
    act.setPan({ x: 40, y: 0 });
    history.undo();
    assert.deepEqual(store.get().view.pan, { x: 40, y: 0 });
    assert.equal(store.get().view.selection, null, "what's gone isn't selected");
    wait(1000);
    act.setUnits("ly");
    assert.equal(history.canRedo(), false);
    history.undo();
    assert.equal(store.get().settings.units, "diagram");
  });
});

describe("zooming", () => {
  it("zooms within its limits, starting at 1", () => {
    const world = createWorld();
    assert.equal(world.view.zoom, 1);
    assert.equal(commands.setZoom(world, 10).view.zoom, MAX_ZOOM);
    assert.equal(commands.setZoom(world, 0).view.zoom, MIN_ZOOM);
    assert.deepEqual(commands.setZoom(world, 2).view.pan, world.view.pan);
  });

  it("zooms from where it is, so presses in a row add up", () => {
    const store = createWorldStore(createWorld());
    const act = bindActions(store, ids());
    act.zoomBy(2);
    act.zoomBy(2);
    assert.equal(store.get().view.zoom, 4);
    act.zoomBy(2);
    assert.equal(store.get().view.zoom, MAX_ZOOM);
  });

  it("keeps the point it zooms at still", () => {
    const at = { x: 120, y: -40 };
    const pan = { x: 30, y: 10 };
    const view = (p: typeof pan, zoom: number) => ({ width: 0, height: 0, origin: p, unit: UNIT * zoom });
    const before = toEvent(view(pan, 1), at);
    const after = toEvent(view(panZoomedAt(pan, 1, 2.5, at), 2.5), at);
    close(before.x, after.x);
    close(before.ct, after.ct);
  });
});

describe("actions on a store", () => {
  it("pins a point where a line crosses a frame's axis, and keeps it there as the frame turns", () => {
    const store = createWorldStore(createWorld());
    const act = bindActions(store, ids());
    const ship = act.placeFrame({ x: 0, ct: 0 });
    act.updateFrame(ship, { beta: 0.5 });
    const a = act.placeEvent({ type: "free", at: { x: 2, ct: 6 } }, { name: "A" });
    const now = act.drawLine(a, { frameId: ship, axis: "space" });
    const b = act.placeEvent({ type: "intersection", a: { kind: "line", id: now }, b: { kind: "axis", frameId: ship, axis: "time" } });
    const scene = store.get().scene;
    const at = eventAt(scene, eventById(scene, b)!)!;
    close(at.x, 10 / 3);
    close(at.ct, 20 / 3);
    const frame = scene.frames[0];
    close(toFrame(frame, at).ct, toFrame(frame, { x: 2, ct: 6 }).ct);
  });

  it("removes what depends on a thing, unpins points where they were, and can put it all back", () => {
    const store = createWorldStore(createWorld());
    const act = bindActions(store, ids());
    const f = act.placeFrame({ x: 0, ct: 0 });
    const e = act.placeEvent({ type: "free", at: { x: 1, ct: 1 } });
    const line = act.drawLine(e, { frameId: f, axis: "space" });
    const pinned = act.placeEvent({ type: "intersection", a: { kind: "line", id: line }, b: { kind: "axis", frameId: "s", axis: "time" } });
    act.measure({ kind: "frame", id: f }, { kind: "event", id: e });
    act.select({ kind: "frame", id: f });

    const { removed, before } = act.remove({ kind: "frame", id: f });
    const scene = store.get().scene;
    assert.deepEqual(removed, { lines: 1, measurements: 1 });
    assert.equal(scene.frames.length, 0);
    assert.equal(eventById(scene, pinned)!.place.type, "free");
    assert.equal(store.get().view.selection, null);

    act.restoreScene(before);
    assert.equal(store.get().scene.lines.length, 1);
    assert.equal(eventById(store.get().scene, pinned)!.place.type, "intersection");
  });

  it("leaves a thing whose id is already there as it is", () => {
    const store = createWorldStore(createWorld());
    const act = bindActions(store);
    act.placeEvent({ type: "free", at: { x: 0, ct: 0 } }, { id: "a" });
    act.drawLine("a", { id: "l" });
    act.drawLine("a", { id: "l", frameId: "other" });
    assert.equal(store.get().scene.lines.length, 1);
    assert.equal(store.get().scene.lines[0].frameId, "s");
  });

  it("reuses a measurement only when asked", () => {
    const act = bindActions(createWorldStore(createWorld()), ids());
    const a = { kind: "event", id: "x" } as const;
    const b = { kind: "event", id: "y" } as const;
    const first = act.measure(a, b);
    assert.equal(act.measure(b, a, { reuse: true }), first);
    assert.notEqual(act.measure(a, b), first);
  });

  it("keeps time in its range, and loops it while playing", () => {
    const store = createWorldStore(createWorld());
    const act = bindActions(store);
    act.setTime(50);
    assert.equal(store.get().clock.tau, 20);
    act.setRange({ from: 5, to: 1 });
    assert.deepEqual(store.get().clock.range, { from: -20, to: 20 });
    act.tick(1);
    assert.equal(store.get().clock.tau, 20, "doesn't move while paused");
    act.setPlaying(true);
    act.tick(1);
    assert.equal(store.get().clock.tau, -20);
  });

  it("points the maths at the world's relativity", () => {
    const store = createWorldStore(createWorld());
    const act = bindActions(store);
    act.setRelativity("galilean");
    assert.ok(isGalilean());
    const frame = { beta: 0.5, origin: { x: 0, ct: 0 } };
    assert.deepEqual(toFrame(frame, { x: 4, ct: 2 }), { x: 3, ct: 2 });
    act.setRelativity("special");
    assert.ok(!isGalilean());
  });
});

describe("saving", () => {
  it("saves what changed under the old keys, and loads it back over the seed", () => {
    const storage = memoryStorage();
    const store = createWorldStore(createWorld(), (world, previous) => saveWorld(storage, "", world, previous));
    const act = bindActions(store, ids());
    act.placeFrame({ x: 1, ct: 0 });
    assert.ok(storage.map.has(STORAGE_PREFIX + "frames"));
    assert.ok(!storage.map.has(STORAGE_PREFIX + "time"), "only what changed");
    act.select({ kind: "frame", id: "id1" });

    const loaded = loadWorld(storage, "", { clock: { tau: 7 } });
    assert.equal(loaded.scene.frames.length, 1);
    assert.equal(loaded.clock.tau, 7, "unsaved parts come from the seed");
    assert.equal(loaded.view.selection, null, "selection isn't saved");
  });

  it("clears one world without touching any other, or the preferences", () => {
    const storage = memoryStorage();
    const keys = ["frames", "theme", "learn:progress", activitySpace("a") + "frames", worldSpace("w") + "frames"];
    for (const key of keys) storage.setItem(STORAGE_PREFIX + key, "[]");
    clearSpace(storage, worldSpace(MAIN_WORLD_ID));
    assert.deepEqual([...storage.map.keys()].map((k) => k.slice(STORAGE_PREFIX.length)).sort(), [
      "learn:progress",
      "problem:a:frames",
      "theme",
      "world:w:frames",
    ]);
    clearSpace(storage, activitySpace("a"));
    clearSpace(storage, worldSpace("w"));
    assert.equal(storage.map.size, 2);
  });

  it("copies a world into another space, so it opens as it was", () => {
    const storage = memoryStorage();
    const store = createWorldStore(createWorld(), (w, p) => saveWorld(storage, "", w, p));
    bindActions(store).placeFrame({ x: 2, ct: 0 });
    copyWorld(storage, "", worldSpace("copy"));
    assert.equal(loadWorld(storage, worldSpace("copy")).scene.frames[0].origin.x, 2);
    assert.equal(loadWorld(storage, worldSpace("other")).scene.frames.length, 0);
  });

  it("copies an activity's world from its seed, even before it's changed", () => {
    const storage = memoryStorage();
    const seed = { scene: { frames: [{ id: "rocket", n: 1, beta: 0.6, origin: { x: 0, ct: 0 }, visible: true }] } };
    copyWorld(storage, activitySpace("a"), worldSpace("copy"), seed);
    assert.equal(loadWorld(storage, worldSpace("copy")).scene.frames[0].id, "rocket");
  });
});

describe("the library of saved worlds", () => {
  it("starts with the world that was always there, in the space it always had", () => {
    const library = defaultLibrary(0);
    assert.equal(library[0].id, MAIN_WORLD_ID);
    assert.equal(worldSpace(MAIN_WORLD_ID), "");
  });

  it("names new worlds so no two share a name, and falls back when a name's cleared", () => {
    let library = defaultLibrary(0);
    library = addWorld(library, newWorldEntry(library, "a", 1));
    library = addWorld(library, newWorldEntry(library, "b", 2));
    assert.deepEqual(library.map(worldName), ["My diagram", "Untitled world", "Untitled world 2"]);
    assert.equal(worldName(renameWorld(library, "a", "  ").find((e) => e.id === "a")!), "Untitled world");
  });

  it("notes changes at most every ten seconds, and lists the most recent first", () => {
    let library = addWorld(defaultLibrary(0), newWorldEntry(defaultLibrary(0), "a", 0));
    assert.equal(touchWorld(library, "a", 5_000), library, "too soon to note");
    library = touchWorld(library, "a", 20_000);
    assert.deepEqual(byRecent(library).map((e) => e.id), ["a", MAIN_WORLD_ID]);
    assert.deepEqual(removeWorld(library, "a").map((e) => e.id), [MAIN_WORLD_ID]);
  });
});
