# Spacetime

![A spacetime diagram with six reference frames, light lines and measured events](docs/hero.png)

An interactive Minkowski spacetime diagram simulator, for building and exploring spacetime diagrams as in IB Physics (HL) A.5. Try it at [spacetime.gdrl.dev](https://spacetime.gdrl.dev).

```bash
npm install
npm run dev
```

## How it's put together

Everything sits on one **world**: a plain value holding the scene (frames, points, lines, measurements), the clock, the settings (relativity and units) and the view (pan, zoom and selection). The canvas, the panels, the toolbar and Learn are all views of it: they read the world, and change it only through its commands.

The code is in layers. Each may import only from those below it, and `eslint.config.mjs` enforces that:

1. `src/lib/`: the maths, as plain functions. `lorentz` (the Lorentz and Galilean transformations, velocities, the interval, worldlines), `relativity` (γ), `kinematics` (which relativity the maths follows), `units`, `lines`, `geometry`, `viewport`, `items`, `naming`, `plural`, `format`.
2. `src/engine/`: the world engine, with no React. `model/` (frames, events, lines, measurements, and how new ones are named), `world` (the `World` type and `createWorld(seed)`), `commands` (pure: a world in, the next world out), `queries` (where pinned points and lines are, names, colours, where an object is at a time), `store` (holds the world and tells listeners when it changes), `history` (undo and redo for a store, with changes in quick succession as one step), `actions` (the commands bound to a store, giving new things ids and names), and `persistence` (saving the world under `spacetime:v1:`, one space per activity).
3. `src/learn/`: the learn engine, with no React. An `Activity` (a lesson, or a problem in parts) is a world to start from and steps. A step can explain, ask (a number, several numbers, a choice, a construction checked by reading the world, or a written answer you mark against the markscheme), hint, and show a worked solution that plays world actions. A step can carry a label and marks, and can start a new world or add to the one it's in. Also sessions (a pure reducer, with marks), progress and best scores, the catalog of collections, and the solution player.
4. `src/content/`: what Learn teaches. The course's lessons in `course/`, the problems in `activities/`, the catalog in `index.ts`, the "Why?" cards in `concepts.tsx`, `build.ts`, which works every answer out from the given data, and `checks.ts`, what construction checks read. `content.test.ts` walks every activity and checks each answer accepts its own solution.
5. The UI, in React. `src/hooks/use-world.ts` is the one place React meets the engine (`WorldContext`, `useWorld`, `useActions`, `usePlayback`). `src/components/` holds generic controls and drawing pieces, and `src/features/` the views: the diagram's layers, panels and tools, the workspace (the diagram pane), and the left column's two tabs, Worlds and Learn.
6. `src/app/`: the shell. `use-open-world.ts` decides which world is open (one of yours, or an activity's) and what the left column shows; `use-activity-run.ts` runs an open activity, with its session and a world for each of its stages; `simulator.tsx` hands the open world's store to the column (Worlds or Learn) and the diagram, side by side.

Run the engine tests, which need no browser, with:

```bash
npm test
```

## Saving and worlds

Everything is saved in this browser's localStorage under `spacetime:v1:`, a part at a time as it changes, so there's no save button. Changes to what's on the diagram, and its settings, can be undone and redone (⌘Z, ⇧⌘Z), and the diagram can be saved as a PNG from the button by its name. Name the open world at the top right. The left column, which is always open, has two tabs: Worlds lists your worlds, to open, copy, delete or start a new one, and Learn has the IB HL course, lessons by syllabus point, and more problems, exam-style and marked. An activity always opens as it's set up; to keep what you've drawn, save it as a world.

Each world is saved in a space of its own: `world:<id>:` (the first one keeps the space it always had, so diagrams from before worlds had names still open), The list itself is `worlds`. A Learn activity's worlds aren't saved: they open as the activity sets them every time, with a fresh session, and **Save as world** at the top right makes the one you're in one of yours (then **Save changes** updates that one). Leaving an activity with unsaved changes asks first. The trash button clears the open world only: yours, or the activity's, which starts it again. Preferences (theme, light rays, unit ticks), Learn's progress and which world is open are in `SHARED_KEYS`, the same in every world.

## Adding to Learn

Write a lesson in `src/content/course/` or a problem in `src/content/activities/`, and add it under its heading in `src/content/index.ts`:

- `defineLesson({ id, title, world, steps, takeaway })` takes you through an idea;
- `defineProblem({ id, title, world, intro, steps, takeaway })` asks a question in parts: `intro` is the stem, shown above every part.

Each step has any of `label` ("(a)"), `marks`, `world`, `body`, `prompt`, `answer`, `hints` and `solution`. A step without an answer is read, then continued from. `world: newWorld(seed)` gives a step a world of its own (going back shows the last one as it was left); `world: changeWorld((act) => …)` adds to the world it's in, the first time the step is reached. Without one, a step carries on in the same world.

`world` is a `WorldSeed`: the scene, clock and settings it starts from. Give its things fixed ids, so checks and solution steps can refer to them. Answers come from `build.ts` helpers, never typed in. A construction's `check(world)` reads the world with the engine's queries, so any correct construction counts. A solution step's `apply(act)` uses the same actions as the toolbar.

## Adding a new kind of thing (a rod, a light pulse…)

1. In the engine: its model in `src/engine/model/<thing>.ts`, a list for it in `Scene` (`world.ts`), its commands and actions, what `queries` should know of it (its name, where it is), and its key in `persistence`. Add its kind to `ItemKind` in `src/lib/items.ts`. Test it in `engine.test.ts`.
2. In the UI, in `src/features/<thing>/`: a layer that draws it inside `DiagramCanvas`, a `use-place-<thing>-tool` that returns a `DiagramTool`, an inspector panel built from `Panel` and `Field`, and a `<thing>SceneItems()` for the components panel.
3. Wire the UI pieces into `src/features/workspace/workspace.tsx`.
