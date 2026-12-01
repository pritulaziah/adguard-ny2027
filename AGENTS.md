# AGENTS.md

## Table of Contents

- [Project Overview](#project-overview)
- [Technical Context](#technical-context)
- [Project Structure](#project-structure)
- [Build And Test Commands](#build-and-test-commands)
- [Contribution Instructions](#contribution-instructions)
- [Code Guidelines](#code-guidelines)
  - [System Design](#system-design)
  - [Architecture](#architecture)
  - [Code Quality](#code-quality)
  - [Testing](#testing)
  - [Dependency Management](#dependency-management)
  - [Configuration & Documentation](#configuration--documentation)
  - [Other](#other)

## Project Overview

AdGuard 2026 in Review is a static, single-page 3D website. It turns the
AdGuard 2026 product highlights into a paper-craft world with four
seasons and a route of story stops. AdGuard users and visitors scroll
through the scene, open a release dialog at each stop, and read short
notes on the paper figures. The site gives a quick visual tour of the
year without a long list of release notes.

## Technical Context

- **Language/Version**: TypeScript 6.0.3 (`~6.0.3`), Svelte 5.57.3,
  Node.js 24.
- **Primary Dependencies**: Three.js 0.187 (`three/webgpu`, TSL),
  Vite 8.3.6, Vitest 5.1.2, Prettier 3.10.1 with
  `prettier-plugin-svelte`.
- **Storage**: No backend and no database. The language choice persists
  in `localStorage` under the key `adguard-ny27-language`. All other
  state is in memory.
- **Testing**: Vitest 5 in the Node environment. Test files sit next to
  the code and use the `.test.mjs` extension by default.
- **Target Platform**: Current Chrome, Edge, Firefox, and Safari. The
  scene uses WebGPU when available and falls back to WebGL2. The build
  is static and deploys to GitHub Pages.
- **Project Type**: Website (static client-rendered single-page 3D
  site).
- **Performance Goals**: Keep the measured baseline: 46–95 draw calls,
  about 250 000 triangles, and about 7 ms frame time at 1440×900. Do not
  add a per-frame cost without a measurement.
- **Constraints**: No server rendering and no SvelteKit. The Vite base
  is `./`, so the site works from a subpath. The WebGL2 fallback, reduced
  motion, keyboard access, and ARIA state must stay. Interface and story
  copy exist in Russian and English.
- **Scale/Scope**: One page, four seasons, a route of story stops, six
  stories, one release dialog per story, and 52 test files. The audience
  is public.

## Project Structure

```text
.
├── index.html                  # Vite entry; mounts src/main.ts into #app
├── src/
│   ├── main.ts                 # Mounts App and imports the global CSS
│   ├── App.svelte              # Composition root: language, errors, Stage, overlays
│   ├── app.css                 # Global styles and stage/content z-index
│   ├── styles/fonts.css        # @font-face rules for the bundled fonts, Cyrillic and Latin
│   └── lib/
│       ├── content/            # RU/EN copy, story data, notes, shared Svelte stores
│       ├── ui/                 # Svelte DOM components: story card, dialog, note, help
│       └── world/              # Three.js paper world
│           ├── Stage.svelte    # Renderer and camera setup, frame loop, teardown
│           ├── YearWorld.ts    # World orchestrator: build, tick, destroy
│           ├── scene-context.ts # Builder context shared by scenery, figures, and vehicles
│           ├── part-motion.ts  # Part kinds, the motion registry, and motion binding
│           ├── random.ts       # Seeded build-time randomness
│           ├── journey-state.ts # Journey store and the motion-start rule
│           ├── paper/          # Paper engine: assets, material, geometry, batching, shape tree nodes
│           ├── route/          # Route length, stops, seasons, summer bridge, and finale layout
│           ├── birds/          # Sky bird classes: wingbeat, flights, season group
│           ├── year/           # Frame loop, input, sparks, CSS layer; camera/, story/, finale/, weather/
│           ├── scenery/        # Route builders grouped by object: ground/, trees/, sky/, birds/, stations/, mascots/, summer/
│           ├── animals/        # PaperAnimal base and gesture timing; figures/ and motions/
│           └── vehicles/       # Retro van, roof cargo, wheels, exhaust
├── public/                     # Fonts, logo, mascot images, story covers, screenshots
├── .github/workflows/          # ci.yml for pull requests, deploy.yml for main
└── design/                     # Source art (gitignored)
```

## Build And Test Commands

- **Install**: `npm ci`
- **Build**: `npm run build`
- **Test**: `npm test`
- **Test in watch mode**: `npm run test:watch`
- **Type check**: `npm run check`
- **Lint**: N/A. No linter is configured. `npm run check` is the static
  analysis gate.
- **Format check**: `npm run format:check`
- **Format fix**: `npm run format`
- **Run**: `npm run dev`
- **Preview the build**: `npm run preview`

## Contribution Instructions

- You MUST verify the change with the formatter, the type checker, the
  tests, and the build. Use these commands:
  - `npm run format` to fix the formatting
  - `npm run format:check` to check the formatting
  - `npm run check` to run `svelte-check` and the TypeScript checks
  - `npm test` to run all tests
  - `npm run build` to confirm that the site builds
- You MUST update the unit tests for changed behavior.
- You MUST run all tests and make them pass.
- You MUST update the Russian and English copy in the same change. A
  copy change in one language alone is incomplete.
- You MUST update `src/lib/world/route/route.test.mjs` when you change the
  route or the seasons.
- You MUST keep every world object module at 300 lines or fewer. The
  test `src/lib/world/module-size.test.mjs` enforces this limit.
- You MUST update `README.md`, `DEVELOPMENT.md`, and `CONTRIBUTING.md`
  when a change makes them inaccurate. Update the content table in
  `DEVELOPMENT.md` when a file that holds copy moves.
- You MUST update the Project Structure section of `AGENTS.md` when the
  project structure changes.
- If a prompt asks for a refactoring or an improvement, capture the
  resulting rule in the relevant Code Guidelines section of `AGENTS.md`.
- After you complete a task, verify the code against the Code Guidelines
  in `AGENTS.md`.
- You MUST NOT add a dependency without a reason. State the reason in the
  pull request.

## Code Guidelines

### System Design

Design for a static, client-side, GPU-bound page:

- The site is static. Do not add a server, an API, authentication, or a
  runtime secret. The build in `dist/` must work from GitHub Pages with
  the `./` base.
- The frame budget is the main design constraint. Keep the shared paper
  material, the one static mesh per paper object and per moving part, and
  the low draw-call count. Measure before and after a change that can
  touch the frame cost.
- Keep both renderers. Test the WebGPU path and the WebGL2 path
  (`?webgl`).
- **Viewport size**: `Stage.svelte` owns the viewport size. It holds the
  one `ResizeObserver`, measures `.world-stage` on a change, sizes the
  drawing buffer, and passes the same numbers to `YearWorld.resize`. A
  world module MUST NOT observe the canvas or measure a box of its own.
  `src/lib/world/viewport-owner.test.mjs` enforces this rule.
- Bind animation to each part at build time. Do not add a per-frame
  `switch` or a motion lookup. Skip the motion of parts that are far
  from the camera.
- Dispose every GPU resource on teardown: geometry, material, texture,
  instance buffer, and renderer. Release the shared paper resources through
  `PaperAssets.dispose()`, so a remount starts clean.
- Stop the animation loop when the tab is hidden and while a story
  dialog is open.
- Respect `prefers-reduced-motion` in every animated subsystem.
- Write to the DOM and the CSS3D layer only when the state changes. Do
  not write on every frame.
- Keep keyboard access and ARIA state. The arrow keys move between
  stops.
- Render only after the world is built and the shaders are precompiled.
- **Precompile coverage**: `precompileView` takes the field of view from the
  scene bounds, not from a fixed angle. `year/precompile.test.mjs` asserts
  that every mesh of the route and the finale sits inside that view at a
  landscape and a portrait shape. A new object near the route end must keep
  the test green.
- **Particle fields**: Put a small repeated paper field, such as the van
  exhaust, in one `InstancedMesh` with a dynamic instance
  buffer. Do not add one mesh per particle. A per-instance colour multiplies
  the sheet colour node.
- Do not hold the user on a blank page. The loading and error states in
  `App.svelte` must stay.

### Architecture

Apply these principles:

- **Separation of Concerns** — content, DOM UI, and the 3D world each
  handle one aspect.
- **Single Responsibility Principle** — every file, class, and function
  has one reason to change.
- **Dependency Direction** — dependencies point from the shell to the
  world and the UI, and from both to content. Content is a leaf.
- **Explicit Boundaries** — modules interact through exported types,
  stores, and builder functions. Do not reach into another module's
  internals.
- **Data Flow Clarity** — content stores carry UI state. The journey
  store carries movement state. The world reads both and reacts.
- **Minimize Coupling, Maximize Cohesion** — keep each scenery object
  and each animal in its own module.
- **Make Invalid States Impossible** — use string-literal unions and
  `Record<Language, …>` types for content.
- **Observability Built-in** — report load failures to `onerror` and
  show a user-facing message. Log only at the top level.
- **Keep It Boring** - prefer a plain class or a builder function over a
  clever abstraction.
- **Weather layer** - `year/weather/` exposes one `WeatherLayer` class from
  `index.ts`. It owns three `WeatherStratum` subclasses: sky, midground,
  and foreground. Each class lives in its own file. Each stratum owns its
  season presets and particle placement. Pass build-time randomness as an
  `rng` function.

The layers, from the shell to the leaf:

| Layer     | Responsibility                                             | Examples                                              |
| --------- | ---------------------------------------------------------- | ----------------------------------------------------- |
| App shell | Composition, language, loading and error state             | `src/App.svelte`, `src/main.ts`                       |
| World     | Three.js scene, frame loop, camera, input, DOM story layer | `src/lib/world/Stage.svelte`, `YearWorld.ts`, `year/` |
| UI        | Svelte DOM components for stories, dialogs, and notes      | `src/lib/ui/StoryModal.svelte`, `ObjectFact.svelte`   |
| Content   | Copy, story data, typed interactions, shared Svelte stores | `src/lib/content/i18n.ts`, `articles.ts`              |

```text
index.html
   ↓
src/main.ts → src/App.svelte
   ↓
world/Stage.svelte → world/YearWorld.ts → world/{paper,route,year,scenery,animals,vehicles}
   ↓
content/*  (leaf: imports only svelte/store)
```

`world/` may import `content/`. `ui/` may import `content/`. `content/`
MUST NOT import `world/` or `ui/`.

**Known exclusions** (to be fixed):

- `src/lib/ui/WallStory.svelte` imports `STOP_COUNT` from
  `../world/route/route`. The UI layer depends on a world constant.
- `src/lib/world/year/story/stories.ts` imports and mounts
  `../../ui/WallStory.svelte`. The world layer depends on a UI
  component. This is the only UI-to-world and world-to-UI coupling pair.
  Fix it when the story layer gets a separate boundary. Do not add more
  imports in either direction.

### Code Quality

- **Autumn shrubs**: Use broad rounded paper cuts like the tree canopies,
  with two close olive tones and sparse flat red berries. Do not add
  fine twigs, separate pointed leaves, or berry highlights. Bake each
  shrub into one static mesh with gaps between depth bands.
- **Tree style and scale**: Keep spring, summer, and autumn broadleaf trees
  in the same layered paper construction. Use distinct build-time crown
  silhouettes for neighbouring trees, with restrained changes to the lobes
  and trunk. Keep the apparent height difference of
  main trees within 20% with the same camera framing. Distant ridge trees
  remain smaller. Keep resized crowns clear of story text and buttons.
  Build forest firs with four broad curved tiers and rounded
  snow layers, matching the approved festive-tree style. Keep each fir in
  one static mesh. Keep forest firs slim and slightly taller than the main
  broadleaf trees. Apply the same size change to the decorated finale tree
  and its decorations. Keep the gift boxes at their own size and placement.
- **Tree spacing**: Keep visible gaps between small tree groups throughout
  the route, including the transitions between stops and seasons. At most
  two main tree crowns may form one continuous overlapping group. Check
  the spring and autumn transitions as well as the story stops.
- **Owl perch**: Use one smooth, tapered branch contour with a clear fork
  under both feet. Keep the toes in front of the branch face. Preserve the
  owl's proportions and its head motion when changing the perch.
- **Store writes**: Update a shared store only when the value changes.
  `writable.update` notifies even when the updater returns the same object,
  so guard repeated input with the mirrored state.
- **Camera settle**: Snap the camera, the look point, and the pointer to
  their targets below 1e-3 world units. The CSS3D layer compares the camera
  position exactly, so an asymptotic approach keeps it writing every spark
  transform on a still frame.
- **Camera field of view**: `BASE_FOV` in `year/camera/camera.ts` is the widest
  view. Pass it to the stage camera and keep the rig in the same range. Do
  not write 55 at a call site.
- **Frame-loop DOM writes**: React to a language switch in the
  `language.subscribe` callback, not by comparing a rendered label in the frame
  loop: reading `button.title` for each mark costs one DOM read per mark per
  frame. Quantize a per-frame style value such as an opacity to 0.01, so a
  moving card writes about five times less at a step the reader cannot see.
  Clear a material field once behind a `cleared` flag and return early, instead
  of writing it again on every frame of the route.
- **Weather culling**: Keep every weather field in the scene and toggle
  `points.visible` from the camera. Use the season bands in
  `year/weather/weather-season.ts` for both the particle placement and the
  culling, so a hidden field can never hold a particle in view. A hidden
  field keeps its buffers and returns with one visibility flip.
- **Summer pollen**: Use two warm colours for the summer particles of one
  stratum. Do not add a third colour. More colours make the pollen read as
  confetti.
- **Shared paper assets**: One `PaperAssets` in `paper/paper-assets.ts` owns every
  shared resource of one world: the grain texture, the sheet and the
  transparent sheet material, and the cached shape and wheel geometry. The
  world creates one, hands it to builders as `BuilderContext.assets`, and
  calls `dispose()` a single time. Add a new shared texture, material, or
  geometry cache as a member of `PaperAssets`, never as module-level mutable
  state and never as another call in `YearWorld.destroy`. Two worlds must be
  able to hold their own assets at once. The scene sweep receives
  `assets.owns` as its `owned` predicate, so the sweep and `dispose()` never
  release the same resource. The sweep also reads a texture out of a node
  graph, where it never becomes a material field.
- **Paper colours**: Take a shared paper colour from `paper/paper-colors.ts`. One
  name holds one value, so a figure and a scenery prop cannot drift to two
  shades of the same cream. Do not add a second palette for a figure or a
  prop.
- **Figure lifecycle**: `PaperAnimal` paints its figure from the base
  constructor and holds the detail, so a figure cannot be painted twice or
  left half painted. An animal MUST NOT declare instance fields: `paint`
  runs before a subclass field initializer. Pass the value to `super`, add
  paper through `canvas`, create parts with `part()`, and bind a motion with
  `animate(part, …)`. Do not reach for the figure group from an animal.
- **World input**: `WorldInput` owns the listeners and nothing else. Every
  input path asks one injected `canScroll` predicate, and the world composes
  it from the build state, the finale commitment, and `OverlayState.open`. Do
  not subscribe an input class to a content store: the block must stay
  testable without Svelte. The shell owns `OverlayState`, passes it in
  `WorldHost`, and disposes it; the world only reads it.
- **World lifecycle**: `new YearWorld(...)` only wires its objects. `start()`
  begins the build and resolves `true` once the world is live; `stop()` releases
  everything once and cannot be undone. Keep the phase in `WorldPhase` instead of
  a `ready`/`disposed` pair, and never start async work from a constructor: a
  caller that cannot tell when loading began cannot stop it.
- **World composition**: `YearWorld` is a composition root. A concern with
  its own state gets its own module, as `CameraSettle`, `Discoveries`,
  `OverlayState`, and `FinaleStage` do. Do not mirror the journey store in a
  field: read it once per frame with `get(journey)` and write it only on a
  transition.
- **Paper shapes**: Add every paper shape through `PaperNode`. `PaperDetail`
  owns a mesh, `part()` returns a movable owner with its own mesh, and
  `child()` returns a `PaperGroup` whose shapes bake into its owner. All
  three use one verb set and one argument order. Do not add a second shape
  API, share a batch between nodes, or merge meshes after the build.
  `build()` attaches one mesh per owner.
- **Paper batch buffers**: `PaperBatch` writes vertices into growable
  `Float32Array` buffers, and `build()` returns the used range as a view of
  its buffer. Do not collect vertices in `number[]` or copy them into a second
  array at the end of the build. A batch that was built hands its buffer to
  the geometry, so the next `add` starts a new one.
- **Deterministic build**: Take a random build-time value from `seeded()` in
  `random.ts`. The paper grain, the leaf drifts, the flower beds, and the
  weather particles then look the same on every load, and a screenshot
  compares across builds. Do not call `Math.random` in `PaperAssets`,
  `PaperBatch`, a scenery builder, or the weather layer; pass an `rng` in.
- **Paper layering (z-fighting)**: Two painted layers at one depth fight for
  the depth buffer. The fight shows as flicker, and a layer that starts inside
  another shows an intersection line that moves with the animation. Give every
  layer of one figure its own depth range, with a gap of at least 0.002 world
  units between neighbours. Never put two layers at the same range, and never
  let a moving part start inside a static cut. Check the whole depth table of
  the figure when you add a wing, a stripe, or an eye. The bees in
  `animals/figures/beehive.ts` are the reference: body, stripes, eye, and two wings,
  each in its own band. Do not mask the fight with `polygonOffset`: the paper
  needs a real layer order, and the gap stays correct in both renderers.
- **Spark band**: The distance that hides a mark comes from `sparkSpan` in
  `year/sparks.ts`: the half width of the frame at the mark's own depth, plus
  one unit past the edge, and never below `SPARK_SPAN`. Do not write a fixed
  number at the call site and do not count on the CSS3D renderer to cull a
  mark, because it culls nothing; this band is the only rule that hides one.
- **Small prop appearance**: The camera pans past a small prop such as a
  butterfly, so the prop reaches the frame edge before the season band that
  holds it starts. Keep `frustumCulled` at its default and give the prop no
  `visible` gate and no scale ramp. A ramp keyed to a season border runs inside
  the frame, where the reader sees the prop grow. Cull a prop with a season
  border only when the border sits outside the view.
- **Paired parts**: Give the two sides of one paired part one beat phase.
  Store the shared phase in `userData` at build time. Separate phases make
  the left and right wings move against each other.
- **Part motion**: Match the motion to the animal. A butterfly flaps two
  wings on one beat and drifts in a slow loop. Do not reuse the motion of
  another animal because the part kind is close enough.
- **Figure gestures**: Give each animal and the snowman one short paper
  gesture with a long pause. Move rigid cuts in the paper plane. Keep the
  acting simple: a tilt, an ear fold, or an acorn lift needs no chewing or
  facial animation. Keep each figure's motion in its own `*-motion.ts`
  module under `animals/motions/`. Build it with `createGestureMotion`, or
  `createTwoBeatGestureMotion` for a figure with two beats, so the timing,
  the pulse, and the resting check live in one place and the motion file names
  only its window and pose. A part that holds its rest pose skips the write and
  parks its local matrix, instead of letting `updateMatrixWorld` recompose
  every figure near the camera. Share one build-time phase across the figure's
  parts, restart the gesture on a click, and with reduced motion return every
  moving part to its rest pose.
- **Cloud passes**: Reuse the existing clouds and keep each in one mesh.
  Place the moving cloud in front of its sun or moon. Check projected
  overlap in landscape and portrait views. With reduced motion, keep the
  cloud at its clear-sky rest position. Use build-time motion parameters
  and the existing distance culling.
- **Deferred assets**: An asset of the end of the route MUST NOT start with the
  build. `PortraitLoad` in `scenery/mascots/portrait-load.ts` holds three
  deferred promises and starts them once, when `YearWorld.tick` reports a
  distance of `STORY_END - PORTRAIT_LOAD_AHEAD` or more. The sprite and its
  shadow build at once and stay hidden until the picture arrives. Add a new
  picture of the route end to the same class. Do not await it in
  `YearWorld.load`: the first frame then waits for bytes that the reader may
  not reach.
- **Finale sky birds**: The last flock of sky birds leaves the frame with the
  departing van. `FinaleStage` owns the departure offset. `PartFrames` passes it
  to each motion as `MotionFrame.departure`. `FlightGroup` turns it into
  `runtime.escapeX` and `runtime.escapeVx`, so a bird faces its flight and beats
  its wings. The flock flies twice the van offset: its plane is deeper, where the
  frame is wider, and its orbit spread stays. Do not let a flock circle a fixed
  point after the van leaves. With reduced motion the flock goes off the frame at
  once, as the van does.
- **Spark anchor**: Place a spark from the world bounds of its anchor
  (`sparkPoint` in `year/sparks.ts`), never from the anchor origin. The
  anchor is a mesh for a mascot and a group for an animal part, so one rule
  must give the same point for both. The lift is in world units and sits
  above the top of the paper.
- **Paper tessellation**: Cut small curved shapes at 8 segments and curves
  wider than `FINE_SIZE` (0.6 world units) at 12. `curveSegmentsForSize`
  in `paper/paper-geometry.ts` owns the rule. Never write a segment count as a
  literal at a call site: compute it from the size, so a large ellipse
  never turns into a visible polygon. Keep the unit oval templates keyed by
  depth and segment count. Cut a `THREE.Shape` through
  `shapeGeometry(shape, depth)`, which applies the rule; do not build an
  `ExtrudeGeometry` with a literal `curveSegments` next to it.
- **Summer limits**: `SUMMER_START` and `SUMMER_END` live in `route/route.ts`.
  `routeDistance` adds `SUMMER_EXTENSION` between them. `route/seasons.ts` builds
  the summer borders with `routeDistance(SUMMER_START)` and
  `routeDistance(SUMMER_END)`. Do not write the stop multipliers again in a
  season border, or the weather band and the bridge move apart.
- **Summer water**: Keep the river in `scenery/summer/distant-river.ts`
  flat on the meadow floor, narrow, and winding from behind the near
  ridge through the summer bridge arch. Do not add a separate raised
  hill behind the bridge. Batch its static reflections with the banks.
  Keep the arch and stream clear of the flat road, verges, and
  foreground tufts. Use `route/summer-bridge.ts` for both the bridge deck and
  the van's axle heights.
- **Bridge material**: Show the summer bridge as timber: separate planks,
  narrow curved beams, and open wooden rails. Keep it in one static batch.
  Place posts and supports in proportion to `SUMMER_BRIDGE_HALF_SPAN`,
  so the full bridge follows changes to its span.
  Fit its posts and supports within `SUMMER_BRIDGE_HALF_SPAN` so the
  bridge geometry and the road joins use the same length.
- **Types**: TypeScript is strict (`@tsconfig/svelte` sets `strict`).
  `checkJs` is on. Keep `noEmit` and the two-project setup. Do not
  weaken `tsconfig.app.json` or `tsconfig.json` to silence an error.
- **Svelte**: Use Svelte 5 runes. Use `$props()` with an inline type,
  `$state` for local state, `$derived` for computed values, and
  `$effect` for side effects. Use shared Svelte stores for state that
  crosses modules. Use Svelte 5 event attributes (`onclick`,
  `onpointerdown`), not `on:click`.
- **Folder layout**: Group files in `src/lib/world/` by object, not by technical
  layer. The world root holds only the composition root (`Stage.svelte`,
  `YearWorld.ts`) and the types and values that every builder shares
  (`scene-context.ts`, `part-motion.ts`, `random.ts`, `journey-state.ts`).
  The paper engine lives in `paper/`. The route, the seasons, the summer
  bridge, and the finale layout live in `route/`. A figure lives in
  `animals/figures/` and its motion in `animals/motions/`. A scenery object
  lives in the folder of its kind under `scenery/`: `ground/`, `trees/`,
  `sky/`, `birds/`, `stations/`, `mascots/`, or `summer/`. Camera, finale,
  and story code live in `year/camera/`, `year/finale/`, and `year/story/`.
  Put a test next to the module that it covers. A test that spans several
  modules stays in the parent folder. Do not add a file to the world root
  unless it is a composition root or a value that every builder shares.
- **Module size**: Keep every file in `src/lib/world/` at 300 lines or
  fewer, including a test and a shared test fixture.
  `src/lib/world/module-size.test.mjs` enforces this limit. Split by
  object, not by technical layer.
- **Naming**: Use kebab-case for TypeScript modules, PascalCase for
  classes and Svelte components, and UPPER_SNAKE for constants. Use
  `createX`, `addX`, `resetX`, and `unitXGeometry` prefixes for builders,
  and `*.test.mjs` for tests.
- **Class files**: Put one class in one file, named after the class. A
  module that exports several classes must be split.
- **Owned resources**: A system that owns a GPU buffer or needs its own
  teardown gets a class with `update` and `destroy`. A one-shot builder
  stays a function.
- **Owned state**: A class exposes its state through getters and changes it only
  through its own commands. Do not hand out a field for a caller to write, such
  as a motion target or a camera frame: add a command (`seek`) instead, and
  expose the measurement a caller needs (`distanceToTarget`) instead of the
  vector behind it. Do not keep one value twice in one record.
- **Helper placement**: A helper with one caller stays a local function or
  a private method. When a second module needs the same helper, move it to
  a shared module. Do not copy it.
- **Dead code**: Delete a module or helper that nothing imports. Do not
  keep it for later. Check the import graph and the tests first, and keep
  a test-only helper only when a test states a rule. A reserved asset,
  such as a font or a design prompt, can stay.
- **Imports**: Use relative paths. No path aliases exist. Explicit `.ts`
  extensions are allowed (`allowImportingTsExtensions`). Tests use the
  explicit `.ts` extension. Import the module that owns a symbol. Do not add
  `export *` directory barrels: they hide the real dependencies of a file.
- **Documentation**: Add a short doc comment to an exported function or
  constant when the name does not give the full rule. Explain a
  non-obvious constraint (frame cost, GPU lifetime, browser guard), not
  the code line.
- **Errors**: Throw or return from the world builder, catch at
  `YearWorld` or `Stage`, and report through `onerror` with
  `'loadError'` or `'webglError'`. Run the world build through
  `runBuildSteps`, so the `disposed` check sits before the next step
  allocates a layer or a buffer. Clamp an unstable delta with
  `clampDelta` from `year/frame-delta.ts`, the one rule the stage, the world,
  and the held keys share.
- **Assets**: Build an asset URL from `import.meta.env.BASE_URL`. Do not
  start a public asset path with `/`, because the site deploys under a
  repository subpath. Save raster art as WebP at quality 90 with
  `alphaQuality: 100`, and keep the source resolution. Do not commit a
  PNG to `public/`. `src/lib/content/assets.test.mjs` fails on a PNG and
  on an image above 300 KB.
- **Animal accessories**: Fit collars to the neck contour and hide their
  far ends behind the head. Keep the bell ring visible below the collar.
  Check the attachment at the normal scene size, as well as in a close-up.
- **Winter deer**: Keep the deer without a scarf. The snowman already
  wears the winter scarf in the opening scene. Layer all four legs
  behind a separate rounded torso cut, matching `animals/figures/cow.ts`, with
  darker far legs and hooves seated inside the ground shadow.

### Testing

- **Placement and naming**: Put a test next to the module that it covers.
  Use the `.test.mjs` extension. `src/lib/world/year/input.test.ts` is
  the only TypeScript test.
- **Imports**: Import the TypeScript module directly with an explicit
  `.ts` extension.
- **Environment**: Tests run in Node. Do not depend on a real browser.
  Guard browser APIs, or stub them with `vi.stubGlobal` and restore them
  with `vi.unstubAllGlobals()`.
- **Mocking**: Prefer the real Three.js code. Mock only browser globals
  and input events.
- **Data tests**: Check that both languages are complete. Check the
  story list, the release links, the dialog copy, the figure notes, and
  the promo codes.
- **Cover files**: `src/lib/content/articles.test.mjs` checks that every
  story cover path exists under `public/`.
- **Budget tests**: Keep `module-size.test.mjs`, the draw-call tests, and
  the vertex-colour tests. Do not raise a limit to fit a new change. The
  scenery test keeps the unnamed-mesh count at zero.
- **Route and season tests**: Change `route/route.test.mjs` together with
  `route/route.ts` or `route/seasons.ts`.
- **Coverage**: No coverage threshold is configured. Cover the changed
  behavior and the new edge cases.
- **Before merge**: `npm test`, `npm run check`, `npm run format:check`,
  and `npm run build` must all pass.
- **Visual checks**: For a visual or performance change, take screenshots
  at stops 0, 2, 4, 6, and 7 in both languages, with reduced motion, and
  on the `?webgl` fallback.

### Dependency Management

- **Pin new versions**: A new dependency MUST use an exact version. Do
  not copy a range from memory. The current `package.json` uses caret
  ranges for existing packages. Do not widen them.
- **Prefer vanilla solutions**: Use the browser platform, Svelte, and
  Three.js before you add a package. The project has one runtime
  dependency, `three`.
- **Reputable sources only**: Use a well-established, actively maintained
  package.
- **Avoid unpopular libraries**: Do not add a niche or obscure package.
- **Minimize dependency count**: Justify every addition in the pull
  request. Each package adds attack surface and maintenance cost.
- **Use the latest stable version**: Check the registry when you add a
  dependency.
- **Lockfile**: Change `package-lock.json` only through npm. Install with
  `npm ci` in CI and in a clean checkout.

### Configuration & Documentation

- **Runtime configuration**: The site reads `import.meta.env.BASE_URL`
  for asset URLs and `import.meta.env.DEV` for development-only tools.
  No `.env` file exists. Do not add one for a public value.
- **Development flags**: `?stats` opens the Three.js inspector in a
  development build with WebGPU. `?webgl` forces the WebGL2 fallback.
  Keep both flags for testing.
- **Secrets**: Do not commit a secret, a token, or a private key. The
  promo codes in `src/lib/content/mascot-offers.ts` are public marketing
  copy, not secrets.
- **Content locations**: Put interface and story copy in
  `src/lib/content/`. Do not hardcode user-visible text in a component.
  The content-to-file table is in `DEVELOPMENT.md`.
- **Documents to update**: Update `README.md` for a user-visible feature,
  `DEVELOPMENT.md` for a command, layout, or content location change,
  and `CONTRIBUTING.md` for a workflow change.
- **Generated files**: Do not edit `dist/` or `package-lock.json` by
  hand. Keep `src/styles/fonts.css` in sync with the files in
  `public/fonts/`.
- **Formatting configuration**: `.prettierrc.json` is the single source
  of formatting. Do not add a path to `.prettierignore` to pass CI.

### Other

- **TODO list**: Keep open work items in the `## TODO` section of
  `README.md`. Do not keep them in another place.
- **Commit messages**: Use Conventional Commits: a type, a scope, and a
  short imperative subject. Allowed types are `feat`, `fix`, `perf`,
  `test`, `docs`, and `chore`. Keep the subject at 72 characters or
  fewer. Put the reason in the body.
- **Branches**: Create a branch from `main` with a short name such as
  `feat/short-name`.
- **Pull requests**: Keep one purpose per pull request. The project uses
  squash merge, and the pull request title becomes the commit subject.
  Add a screenshot or a recording for a visual change.
- **Product names**: Keep the product name as the product writes it, for
  example "AdGuard Home" and "Meta Quest Browser".
- **Bilingual copy**: Russian and English are equal. A new story, note,
  label, or promo MUST have both languages.
- **Local-only directories**: `design/` and `.playwright-mcp/` are
  gitignored. Do not commit them.
