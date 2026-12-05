# AGENTS.md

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
- **Storage**: No backend and no database. All state is in memory.
- **Testing**: Vitest 5 in the Node environment. Test files sit next to
  the code and use the `.test.mjs` extension by default.
- **Target Platform**: Current Chrome, Edge, Firefox, and Safari. The
  scene uses WebGPU when available and falls back to WebGL2. The build
  is static and deploys to GitHub Pages.
- **Project Type**: Website (static client-rendered single-page 3D
  site).
- **Performance Goals**: Keep the frame cost of the shipped scene. A
  frame time depends on the machine, so the proof is a browser run and
  not a constant in this file. `src/lib/world/draw-budget.test.mjs` is
  the automated gate.
- **Constraints**: No server rendering and no SvelteKit. The Vite base
  is `./`, so the site works from a subpath. The WebGL2 fallback, reduced
  motion, keyboard access, and ARIA state must stay. Interface and story
  copy exist in English.
- **Scale/Scope**: One page, four seasons, a route of story stops, nine
  stories, and one release dialog per story. The audience is public.

## Project Structure

```text
.
├── index.html                  # Vite entry; mounts src/main.ts into #app
├── src/
│   ├── main.ts                 # Mounts App and imports the global CSS
│   ├── App.svelte              # Composition root: errors, Stage, overlays
│   ├── app.css                 # Global styles and stage/content z-index
│   ├── styles/fonts.css        # @font-face rules for the bundled fonts
│   └── lib/
│       ├── content/            # English copy, story data, notes, shared Svelte stores
│       ├── ui/                 # Svelte DOM components: story card, dialog, note
│       └── world/              # Three.js paper world
│           ├── Stage.svelte    # Mounts the stage runtime and destroys it
│           ├── YearWorld.ts    # World orchestrator: build, tick, destroy
│           ├── scene-context.ts # Paper canvas, animator, and the scenery context
│           ├── part-motion.ts  # Part and motion types, the still motion, and the animated check
│           ├── random.ts       # Seeded build-time randomness
│           ├── journey-state.ts # Journey store and the motion-start rule
│           ├── paper/          # Paper engine: assets, material, geometry, batching, shape tree nodes
│           ├── route/          # Route length, stops, seasons, summer bridge, and finale layout
│           ├── birds/          # Sky bird classes: wingbeat, flights, season group
│           ├── year/           # Stage runtime, frame loop, input, sparks, CSS layer; camera/, story/, finale/, weather/
│           ├── scenery/        # Route layout and builders grouped by object: ground/, trees/, sky/, birds/, stations/, mascots/, summer/
│           ├── animals/        # PaperAnimal base and gesture timing; figures/ and motions/
│           └── vehicles/       # Retro van, roof cargo, wheels, exhaust
├── public/                     # Fonts, mascot images, story covers, screenshots
├── docs/                       # Art direction and other reference for contributors
├── .github/workflows/          # ci.yml for pull requests, deploy.yml for main
└── design/                     # Source art (gitignored)
```

## Build And Test Commands

- **Install**: `npm ci`
- **Build**: `npm run build`
- **Test**: `npm test`
- **Test in watch mode**: `npm run test:watch`
- **Type check**: `npm run check`, which runs `svelte-check` and the
  TypeScript checks. This is the static analysis gate, because the
  project has no linter.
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
- You MUST check the change in a browser before you report it, and you MUST
  drive that browser with Playwright, not by hand. Run `npm run build` and
  `npm run preview`, then load the preview URL: it serves the page that
  deploys. Walk every story stop and the finale. Keep the screenshots in the
  gitignored `.playwright-mcp/` directory.
- You MUST launch Playwright's Chromium on the real GPU, not on the
  SwiftShader fallback: pass `--use-gl=angle --use-angle=d3d11
--ignore-gpu-blocklist --enable-unsafe-webgpu`, and trust a frame number
  only when `document.documentElement.dataset.renderer` is `webgpu`.
- You MUST read the performance metrics in the same Playwright run, from the
  `npm run dev` URL, because `window.renderer` exists only in a development
  build. Read `window.renderer.info.render.drawCalls` and
  `window.renderer.info.render.triangles`, measure the frame time over 120
  frames, and open `?stats` for the inspector. Put the values in the pull request.
- You MUST update the unit tests for changed behavior.
- You MUST run all tests and make them pass.
- You MUST update `src/lib/world/route/route.test.mjs` when you change the
  route or the seasons.
- You MUST keep every world object module at 300 lines or fewer. The
  test `src/lib/world/module-size.test.mjs` enforces this limit.
- You MUST update `README.md`, `DEVELOPMENT.md`, and `CONTRIBUTING.md`
  when a change makes them inaccurate. Update the content table in
  `DEVELOPMENT.md` when a file that holds copy moves.
- You MUST update the Project Structure section of this file when the
  project structure changes.
- **Rule budget**: Add a rule only when it prevents a defect that can
  come back. A new rule replaces the rule that it corrects. Put the look
  of one finished object in `docs/art-direction.md`, and put a one-time
  change in the pull request. Keep this file at 520 lines or fewer;
  `src/lib/docs.test.mjs` fails above that.
- After you complete a task, check the code against these rules.

## Code Guidelines

### System Design

Design for a static, client-side, GPU-bound page:

- The site is static. Do not add a server, an API, authentication, or a
  runtime secret. The build in `dist/` must work from GitHub Pages with
  the `./` base.
- The frame budget is the main design constraint. Keep the shared paper
  material, the one static mesh per paper object and per moving part, and
  the low draw-call count.
- **Adaptive pixel ratio**: `year/stage-viewport.ts` owns the drawing buffer scale.
  Start at `min(devicePixelRatio, 1.6)`. A run of slow frames drops one step:
  `min(devicePixelRatio, 1.25)`, then `min(devicePixelRatio, 1)`. Use
  `PixelRatioGovernor` in `year/pixel-ratio-governor.ts`. Keep the thresholds,
  the frame counts, and the dead band there, so one hitch never changes the
  picture and a scale that holds its display rate does not oscillate. A change
  of `devicePixelRatio` keeps the chosen step.
- Keep both renderers. Test the WebGPU path and the WebGL2 path
  (`?webgl`).
- **Viewport size**: `year/stage-runtime.ts` owns the stage runtime, and
  `year/stage-viewport.ts` holds the one `ResizeObserver`. It measures the
  stage on a change, sizes the buffer, and passes the same numbers to
  `YearWorld.resize`. Another world module MUST NOT observe the canvas or
  measure a box of its own; `viewport-owner.test.mjs` enforces this rule.
- Bind animation to each part at build time. Pass the motion function to
  `animate`, so the figure names the motion that it uses and the compiler
  reports a dead reference. Do not add a per-frame `switch`, a motion
  lookup, or a name registry. Skip the motion of parts that are far from
  the camera.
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
  stores, and builder functions. A builder takes only the pieces it reads:
  `PaperCanvas` (detail), `PaperSurface` (assets and group), `PaperMount`
  (place), `Animator` (motion), or their intersection. Pass a position as
  one `PaperSpot` object, not as positional `x, z, scale, y` arguments. Do
  not reach into another module's internals.
- **Data Flow Clarity** — content stores carry UI state. The journey
  store carries movement state. The world reads both and reacts.
- **Minimize Coupling, Maximize Cohesion** — keep each scenery object
  and each animal in its own module.
- **Make Invalid States Impossible** — use string-literal unions for
  content.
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
| App shell | Composition, loading and error state                       | `src/App.svelte`, `src/main.ts`                       |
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

**Known coupling** (fix it, do not extend it): `ui/WallStory.svelte`
imports `STOP_COUNT` from `world/route/route.ts`, and
`world/year/story/stories.ts` mounts `ui/WallStory.svelte`. This is the
only pair in both directions. Do not add a second one.

### Code Quality

- **Art direction**: The approved look of a finished object is in
  `docs/art-direction.md`. Read the part that covers the object before you
  change it. Do not copy that text back into this file.
- **Store writes**: Update a shared store only when the value changes.
  `writable.update` notifies even when the updater returns the same object,
  so guard repeated input with the mirrored state.
- **Camera settle**: Snap the camera, the look point, and the pointer to
  their targets below 1e-3 world units. The CSS3D layer compares the camera
  position exactly, so an asymptotic approach keeps it writing every spark
  transform on a still frame.
- **Camera framing**: `BASE_FOV` in `year/camera/camera.ts` is the widest
  view. Pass it to the stage camera and keep the rig in the same range. Do
  not write 55 at a call site. A portrait frame stands farther back to hold the
  diorama, so aim its bottom edge at `FOREGROUND_Z`; otherwise the bare ground
  in front of the road enters the frame. `year/camera/camera.test.mjs` asserts
  the road stays in frame.
- **Frame-loop DOM writes**: Do not compare a rendered label in the frame
  loop: reading `button.title` for each mark costs one DOM read per mark per
  frame. Quantize a per-frame style value such as an opacity to 0.01, so a
  moving card writes about five times less at a step the reader cannot see.
  Clear a material field once behind a `cleared` flag and return early, instead
  of writing it again on every frame of the route.
- **Weather culling**: Keep every weather field in the scene and toggle
  `points.visible` from the camera. Use the season bands in
  `year/weather/weather-season.ts` for both the particle placement and the
  culling, so a hidden field can never hold a particle in view. A hidden
  field keeps its buffers and returns with one visibility flip. One field is
  one draw call. `src/lib/world/draw-budget.test.mjs` keeps the visible
  count at or under nine.
- **Shared paper assets**: One `PaperAssets` in `paper/paper-assets.ts` owns every
  shared resource of one world: the grain texture, the sheet and the
  transparent sheet material, and the cached shape and wheel geometry. The
  world creates one, hands it to builders as `PaperCanvas.assets`, and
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
- **Figure lifecycle**: `PaperAnimal` holds the detail, and a subclass paints
  it in `paint`. Build a figure through its static `create`, which constructs
  the figure and then paints it, so `paint` runs after the subclass field
  initializers. The constructor stays private, so a half-painted figure cannot
  exist. Declare fields, add paper through `canvas`, create parts with `part()`,
  bind a motion with `animate(part, …)`, and never reach for the figure group.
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
- **Spark anchor**: Place a spark from the world bounds of its anchor
  (`sparkPoint` in `year/sparks.ts`), never from the anchor origin. The
  anchor is a mesh or a group, so one rule must give the same point for
  both. The lift is in world units and sits above the top of the paper.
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
  gesture with a long pause. Move rigid cuts in the paper plane, and keep the
  acting simple: a tilt, an ear fold, or an acorn lift needs no chewing or
  facial animation. Keep each figure's motion in its own `*-motion.ts` module
  under `animals/motions/`, built with `createGestureMotion`, or with
  `createTwoBeatGestureMotion` for a figure with two beats, so the timing,
  the pulse, and the resting check live in one place. A part that holds its
  rest pose skips the write and parks its local matrix, instead of letting
  `updateMatrixWorld` recompose every figure near the camera. Share one
  build-time phase across the figure's parts, restart the gesture on a click,
  and with reduced motion return every moving part to its rest pose.
- **Deferred assets**: An asset of the end of the route MUST NOT start with the
  build. `PortraitLoad` in `scenery/mascots/portrait-load.ts` starts its
  promises once, when the distance is `STORY_END - PORTRAIT_LOAD_AHEAD` or
  more. Add a new picture of the route end to that class, and do not await it
  in `YearWorld.load`: the first frame then waits for bytes that the reader
  may not reach.
- **Finale sky birds**: The last flock leaves the frame with the departing
  van. `FinaleStage` owns the departure offset, `PartFrames` passes it as
  `MotionFrame.departure`, and `FlightGroup` turns it into
  `runtime.escapeX` and `runtime.escapeVx`, so a bird faces its flight and
  beats its wings. The flock flies twice the van offset, because its plane is
  deeper, where the frame is wider. Do not let a flock circle a fixed point
  after the van leaves. With reduced motion the flock goes off the frame at
  once, as the van does.
- **Paper tessellation**: Cut small curved shapes at 8 segments and curves
  wider than `FINE_SIZE` (0.6 world units) at 12. `curveSegmentsForSize`
  in `paper/paper-geometry.ts` owns the rule. Never write a segment count as a
  literal at a call site: compute it from the size, so a large ellipse
  never turns into a visible polygon. Keep the unit oval templates keyed by
  depth and segment count. Cut a `THREE.Shape` through
  `shapeGeometry(shape, depth)`, which applies the rule; do not build an
  `ExtrudeGeometry` with a literal `curveSegments` next to it.
- **Summer limits**: `SUMMER_START` and `SUMMER_END` live in `route/route.ts`,
  and `route/seasons.ts` builds the borders with `routeDistance`, so the
  weather band and the bridge cannot move apart. Do not write the stop
  multipliers again in a season border. `route/summer-bridge.ts` gives both
  the deck and the axle heights of the van, so the two cannot drift.
- **Types**: TypeScript is strict (`@tsconfig/svelte` sets `strict`).
  `checkJs` is on. Keep `noEmit` and the two-project setup. Do not
  weaken `tsconfig.app.json` or `tsconfig.json` to silence an error.
- **Svelte**: Use Svelte 5 runes. Use `$props()` with an inline type,
  `$state` for local state, `$derived` for computed values, and
  `$effect` for side effects. Use shared Svelte stores for state that
  crosses modules. Use Svelte 5 event attributes (`onclick`,
  `onpointerdown`), not `on:click`.
- **Folder layout**: The tree in Project Structure is the layout. Group
  scenery files by object under `scenery/`, put a figure in
  `animals/figures/` and its motion in `animals/motions/`, and put camera,
  finale, and story code in `year/camera/`, `year/finale/`, and
  `year/story/`. Put a test next to the module that it covers; a test that
  spans several modules stays in the parent folder. Do not add a file to the
  world root unless it is a composition root or a value that every builder
  shares.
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
  PNG or a JPEG to `public/`. `src/lib/content/assets.test.mjs` fails on
  a PNG, a JPEG, and an image above 300 KB. Keep `src/styles/fonts.css`
  in sync with the files in `public/fonts/`.

### Testing

- **Placement and naming**: Put a test next to the module that it covers,
  with the `.test.mjs` extension, and import the TypeScript module directly
  with an explicit `.ts` extension. `src/lib/world/year/input.test.ts` is the
  only TypeScript test.
- **Environment**: Tests run in Node. Do not depend on a real browser.
  Guard browser APIs, or stub them with `vi.stubGlobal` and restore them
  with `vi.unstubAllGlobals()`. Prefer the real Three.js code and mock only
  browser globals and input events.
- **Data tests**: Check the story list, the release links, the dialog
  copy, and the figure notes.
- **Cover files**: `src/lib/content/articles.test.mjs` checks that every
  story cover path exists under `public/`.
- **Budget tests**: Keep `module-size.test.mjs`, `src/lib/docs.test.mjs`,
  `draw-budget.test.mjs`, and the vertex-colour tests. Do not raise a limit
  to fit a new change. `draw-budget.test.mjs` counts the visible draw list at
  every stop and at the finale, in a landscape and a portrait view, and
  measures the weather fields at the season borders. The scenery test keeps
  the unnamed-mesh count at zero.
- **Route and season tests**: Change `route/route.test.mjs` together with
  `route/route.ts` or `route/seasons.ts`.
- **Visual checks**: For a visual or performance change, take screenshots
  with Playwright at stops 0, 2, 4, 6, and the finale, with reduced motion,
  and on the `?webgl` fallback. One browser launch does the whole matrix:
  the variants are contexts of that run, each screenshot is taken in the
  pass that asserts it, and a DOM or UI change needs only one plain load.
  Record the draw calls, triangles, and frame time next to the screenshots.

### Dependency Management

- **Pin new versions**: A new dependency MUST use an exact version. Do
  not copy a range from memory. The current `package.json` uses caret
  ranges for existing packages. Do not widen them.
- **Prefer vanilla solutions**: Use the browser platform, Svelte, and
  Three.js before you add a package. The project has one runtime
  dependency, `three`.
- **Reputable sources only**: Use a well-established, actively maintained
  package. Do not add a niche or obscure package.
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
- **Secrets**: Do not commit a secret, a token, or a private key.
- **Content locations**: Put interface and story copy in
  `src/lib/content/`. Do not hardcode user-visible text in a component.
  The page title and meta description stay in `index.html`, so a crawler
  reads the same text before the script runs.
  The content-to-file table is in `DEVELOPMENT.md`.
- **Documents to update**: Update `README.md` for a user-visible feature,
  `DEVELOPMENT.md` for a command, layout, or content location change,
  and `CONTRIBUTING.md` for a workflow change.
- **Formatting configuration**: `.prettierrc.json` is the single source
  of formatting. Do not add a path to `.prettierignore` to pass CI.
