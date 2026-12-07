# AdGuard 2026 in Review

A paper-craft world of AdGuard's 2026 highlights.

## Description

AdGuard 2026 in Review turns the year into a paper-craft world with four
seasons, a welcome, nine story stops, and a finale. At each story stop a
story fades in. Its button opens a longer release dialog. Animals and
small props occupy close paper planes on both sides of the road. The page is for
AdGuard users and anyone who wants a quick tour of what the team shipped in
2026, without reading a long list of release notes.

## Access

- **URL**: https://pritulaziah.github.io/adguard-ny2027/
- **Browsers**: a current Chrome, Edge, Firefox, or Safari. The scene
  uses WebGPU when the browser provides it and falls back to WebGL2.
- **Account**: no account and no sign-in.

## Quick start

1. Open the page URL.
2. Scroll or drag to move through the seasons.
3. Open a story with its button. Hover over or tap a figure to start its
   paper gesture. Use Tab and Enter to activate a figure with the keyboard.

## Features

- Nine stories, one at each story stop, across four seasons.
- A reindeer with branching antlers opens the winter route. A spotted deer
  joins the fox among the spring blossoms.
- A release dialog for every story, with a cover image and a link to the
  AdGuard blog.
- A short paper gesture for each animal and the snowman. A tap or a keyboard
  activation repeats the gesture at any time, also while the van moves. A
  pointer that only passes over a figure starts nothing. Reduced motion keeps
  the figures at rest.
- A curved wooden summer bridge over a paper stream with broad bends and
  muted blue layers. The van climbs and descends its deck.
- Five paper butterflies fly across the summer meadows. Hay bales stand
  beside the sheep and in the cow's meadow.
- Clouds slowly pass in front of the sun and moons.
- A flock follows the van in both directions. Its bird species changes with
  the season while the flight continues.
- Text stays readable in portrait and landscape. A phone held upright gets its
  own frame: one centred story block at the top, the sky below it, and the road
  at the bottom. A rotated phone keeps one centred block above the diorama and
  shrinks its type to fit. A portrait tablet and a desktop keep the wide
  composition. Small screens show fewer, smaller weather particles.
- Keyboard support: the arrow keys move between stops.
- A compact final scene starts the departure automatically after 40% of its
  length. The mascots stand behind the road.
- Colourful fireworks frame the final greeting with sparks that fly apart and fade.
  Reduced motion keeps the three bursts still.

## Documentation

- [Development](DEVELOPMENT.md) — set up the project, run the commands,
  change the content
- [Contributing](CONTRIBUTING.md) — report a problem, propose a change,
  open a pull request
- [Security](SECURITY.md) — report a vulnerability privately

## TODO

- [ ] Explore a distinct, expressive animation for each figure, including animals and the snowman. Reduce repeated
      movements, try different ideas, and choose the most interesting animation
      for each figure.
- [ ] Decide whether one vehicle runs the whole route: a car in every season
      or a train in every season. The summer scene has a bright meadow with
      a narrow stream and a curved wooden bridge. Decide the future of the
      bicycle and the punt. Wait for concept approval before this work starts.
- [ ] Decide the final font set and delete the unused fonts. Unbounded is
      declared but not used in code today. Keep it while the design is in
      progress, then delete the unused files in `public/fonts` and their
      `@font-face` rules in `src/styles/fonts.css`.
- [ ] Shrink the mascot portrait textures further. The three WebP portraits
      weigh 432 KB at full resolution. The scene shows a figure about 200 px
      high on a desktop screen. To go lower, crop each image to its box in
      `portraits.json`, resize it to 800 px high, update the crop numbers, and
      remove the UV remap in `paper-sprite.ts`. The result is about 145 KB.
      Take this step only if the smaller texture looks the same in the finale.
- [ ] Build the paper figures of a season only when the reader comes near it.
      Every animal, tree, and prop builds at start today, though a reader sees
      one stop at a time. three drops what lies outside the view, but the build
      cost and the buffers of the whole route stay. Start with the figures at
      the far end of the route.
