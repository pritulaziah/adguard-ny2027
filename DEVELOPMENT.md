# Development

How to set up the project, run it, and change it.

## Requirements

- Node.js 24 (the version the deploy workflow uses).
- npm, included with Node.js.

## Set up

```sh
npm ci
```

`npm ci` installs the exact versions from `package-lock.json`.

## Run

```sh
npm run dev
```

Open the address that Vite prints, usually
http://localhost:5173.

## Commands

| Command                | What it does                                   |
| ---------------------- | ---------------------------------------------- |
| `npm run dev`          | Starts the development server.                 |
| `npm run build`        | Builds the site into `dist/`.                  |
| `npm run preview`      | Serves the built site.                         |
| `npm test`             | Runs every test once with Vitest.              |
| `npm run test:watch`   | Runs the tests in watch mode.                  |
| `npm run check`        | Runs `svelte-check` and the TypeScript checks. |
| `npm run format`       | Rewrites every file with Prettier.             |
| `npm run format:check` | Reports files that Prettier would change.      |

Run `npm run format:check`, `npm test`, `npm run check`, and
`npm run build` before you open a pull request.

## Formatting

The code is formatted with Prettier. The settings are in
`.prettierrc.json`, and `.prettierignore` lists the paths that Prettier
does not touch. Run `npm run format` to rewrite the files, or
`npm run format:check` to list the files that need a change. CI fails
when a file does not match the settings.

The VS Code extension `esbenp.prettier-vscode` formats a file on save
when you make it the default formatter.

## Browser support

The scene uses WebGPU when the browser provides it. Otherwise it falls
back to WebGL2. Chrome and Edge provide WebGPU on most current systems.
The console prints a warning when the app uses the WebGL2 fallback.

## Diagnostics

The spring ladybirds share one instanced paper mesh. `Ladybirds`
owns its instance buffer and geometry; `YearWorld` updates and destroys it.

A development build exposes the live renderer as `window.renderer`.
Read `renderer.info.render.drawCalls` and `renderer.info.render.triangles`
for the frame that the reader sees. `renderer.info.render.calls` counts the
render objects since the page started, so it is not a frame value. Add
`?stats` to the URL for the Three.js inspector, and `?webgl` to check the
WebGL2 fallback. `window.renderer` does not exist in a production build.

Story text sizes are bounded in `src/app.css`. An upright phone holds the
story copy at the top of the frame. A rotated phone holds one centred column
above the diorama, and its type follows the frame height, so the card fits and
the title stays on one line. `WeatherLayer.resize` takes the stage size from
`YearWorld` and scales particle count and size from the shorter side. A phone
keeps the same particle budget when rotated. The fields keep their buffers and
animation.

## Project layout

| Path                      | Content                                                                                                                                         |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/content/`        | Stories, dialog copy, figure labels, UI strings                                                                                                 |
| `src/lib/ui/`             | Svelte components: wall story and story dialog                                                                                                  |
| `src/lib/world/`          | Three.js scene root: composition, world types, `journey-state.ts`                                                                               |
| `src/lib/world/paper/`    | Paper engine: assets, sheet material, geometry, batching, shape tree                                                                            |
| `src/lib/world/route/`    | Route length, stops, seasons, summer bridge profile, finale layout                                                                              |
| `src/lib/world/year/`     | Stage runtime, frame loop, input, figure controls, `camera/`, `story/`, `finale/`, `weather/`                                                   |
| `src/lib/world/scenery/`  | Route table in `route-layout.ts`, scene builder, and object builders: `ground/`, `trees/`, `sky/`, `birds/`, `stations/`, `mascots/`, `summer/` |
| `src/lib/world/vehicles/` | Retro van, separate roof cargo builder, wheels, exhaust                                                                                         |
| `src/lib/world/animals/`  | PaperAnimal base and gesture timing; `figures/` and `motions/`                                                                                  |
| `src/App.svelte`          | Page frame and error state; the loading card lives in `index.html`                                                                              |
| `public/`                 | Fonts, WebP story covers and screenshots                                                                                                        |
| `docs/`                   | Art direction and other long-form reference for contributors                                                                                    |
| `.github/workflows/`      | GitHub Actions: deploy and CI                                                                                                                   |

The paper shape tree is in `src/lib/world/paper/paper-node.ts`,
`paper-detail.ts`, and `paper-group.ts`. Every scenery object and every
figure adds its shapes through these nodes. A detail owns a mesh, a part
owns a movable mesh, and a static group bakes into its owner.

`PaperAssets` in `src/lib/world/paper/paper-assets.ts` holds every shared
paper resource of one world: the grain texture, the sheet and transparent
sheet materials, and the cached shape and wheel geometry. The world creates
one and calls `dispose()` once, so a new cache needs no new teardown call.

To change a figure's gesture, edit its `*-motion.ts` file in
`src/lib/world/animals/motions/`. The shared `figure-gesture.ts` controls
timing. Keep each gesture short, with a pause before it repeats. Parts of
one figure share a phase. Hover, tap, or keyboard activation starts the gesture again.

To change the cloud passes, edit `clouds.ts` and `cloud-motion.ts` in
`src/lib/world/scenery/sky/`. Reduced motion leaves each moving cloud
beside its sun or moon.

The approved look of a finished object is in
[docs/art-direction.md](docs/art-direction.md). Read the part that covers
an object before you change it.

## Where to change content

| Change                                                 | File                                        |
| ------------------------------------------------------ | ------------------------------------------- |
| Story title, summary, station, cover, release link     | `src/lib/content/articles.ts`               |
| Story dialog copy: lead, timeline, passages, afterword | `src/lib/content/story-deep-dive.ts`        |
| Interface text and figure labels                       | `src/lib/content/i18n.ts`                   |
| Welcome and finale copy                                | `src/lib/content/i18n.ts`                   |
| Page title and meta description                        | `index.html`                                |
| Loading card markup, its style, and its label          | `index.html`                                |
| Route length and stop positions                        | `src/lib/world/route/route.ts`              |
| Season borders and colour ramps                        | `src/lib/world/route/seasons.ts`            |
| Object, tree, and animal placement along the route     | `src/lib/world/scenery/route-layout.ts`     |
| Spring ladybird placement and colour selection         | `src/lib/world/scenery/ground/ladybirds.ts` |

The nine story intervals keep their original spacing. `routeDistance` shortens
the final approach, and `routeProgress` is its inverse. `FINALE_START` and
`FINALE_TRIGGER` in `route.ts` define the final winter scene and its 40%
automatic handoff. After that point, `JourneyMotion` completes the route and
blocks further input. `FINALE_MASCOT_Z` in `route/finale.ts` keeps every mascot
behind the road.

Every change to the route or the seasons needs the matching update in
`src/lib/world/route/route.test.mjs`.

## Tests

Tests use Vitest and run in a Node environment. A test file sits next
to the code it covers and has the `.test.mjs` extension. The one
TypeScript test is `src/lib/world/year/input.test.ts`. Tests import
TypeScript modules directly.

Some test files are:

- `src/lib/world/route/route.test.mjs` — route geometry, seasons, movement.
- `src/lib/content/articles.test.mjs` — story data and release links.
- `src/lib/content/story.test.mjs` — dialog copy.
- `src/lib/world/module-size.test.mjs` — the 300-line module limit.
- `src/lib/world/draw-budget.test.mjs` — the draw-call and weather field budget.
- `src/lib/content/assets.test.mjs` — image format and the 300 KB limit.
- `src/lib/docs.test.mjs` — the length limit of `AGENTS.md`.

## Images

Put raster art in `public/` as WebP. Use quality 90 and
`alphaQuality: 100`, so a transparent edge keeps its colour. Keep the
source resolution. `src/lib/content/assets.test.mjs` rejects a PNG, a
JPEG, and an image above 300 KB.

## Deployment

A push to `main` runs `.github/workflows/deploy.yml`. The workflow
tests, builds, and publishes `dist/` to GitHub Pages at
https://pritulaziah.github.io/adguard-ny2027/.

Pull requests run `.github/workflows/ci.yml`, which runs the same tests,
the type check, and the build without publishing.
