# Art direction

This page holds the approved look of the objects that the paper world
already has. Read the part that covers an object before you change it.
This page is not a rule list for a new task. It keeps a decision that a
screenshot cannot show on its own: the tone, the layer order, and the
proportion that the team agreed on.

`AGENTS.md` holds the rules that prevent a defect. Keep a new look
decision in the pull request. Move it here only when the decision changes
an object that stays in the scene.

## Trees

**Style and scale**: Keep spring, summer, and autumn broadleaf trees in
the same layered paper construction. Use distinct build-time crown
silhouettes for neighbouring trees, with restrained changes to the lobes
and trunk. Keep the apparent height difference of main trees within 20%
with the same camera framing. Distant ridge trees remain smaller. Keep
resized crowns clear of story text and buttons.

Build forest firs with four broad curved tiers and rounded snow layers,
matching the approved festive-tree style. Keep each fir in one static
mesh. Keep forest firs slim and slightly taller than the main broadleaf
trees. Apply the same size change to the decorated finale tree and its
decorations. Keep the gift boxes at their own size and placement.

**Spacing**: Keep visible gaps between small tree groups throughout the
route, including the transitions between stops and seasons. At most two
main tree crowns may form one continuous overlapping group. Check the
spring and autumn transitions as well as the story stops.

## Autumn shrubs

Use broad rounded paper cuts like the tree canopies, with two close olive
tones and sparse flat red berries. Do not add fine twigs, separate
pointed leaves, or berry highlights. Bake each shrub into one static mesh
with gaps between depth bands.

## Owl perch

Use one smooth, tapered branch contour with a clear fork under both feet.
Keep the toes in front of the branch face. Preserve the owl's proportions
and its head motion when you change the perch.

## Animals

**Accessories**: Fit collars to the neck contour and hide their far ends
behind the head. Keep the bell ring visible below the collar. Check the
attachment at the normal scene size, as well as in a close-up.

**Winter deer**: Keep the deer without a scarf. The snowman already wears
the winter scarf in the opening scene. Layer all four legs behind a
separate rounded torso cut, matching `animals/figures/cow.ts`, with
darker far legs and hooves seated inside the ground shadow.

## Marks

Show one question glyph over every interactive figure. Draw the mark to
the Base Components Library rule: a 24 grid, a 1.5 stroke, and round caps
and joins. Use a warm dark-grey glyph on an opaque cream circle with a
muted brown dashed border and a small shadow. Keep this contrast on
hover and keyboard focus, so every season uses the same readable mark.
Do not use a four-pointed star: the reader took it for the Gemini logo.

## Sky

**Bird season change**: One flock follows the van through the whole route,
in both directions, while it circles and beats its wings. At a season
border, change only the bird species. Preserve the flock's position,
direction, and flight phase through the change, so the sky stays occupied.
Keep the birds at full size. The last flock leaves with the van in the
finale.

**Cloud passes**: Reuse the existing clouds and keep each in one mesh.
Place the moving cloud in front of its sun or moon. Check the projected
overlap in landscape and portrait views. With reduced motion, keep the
cloud at its clear-sky rest position.

**Finale fireworks**: Show spherical firework shells with a short rising comet,
an ignition flash, an outer chrysanthemum ring, and an inner pistil ring. Give
each burst one cohesive shell hue (gold, crimson, azure, emerald, or violet)
paired with warm cream-white tips and a complementary inner core, and cycle the
palette across waves so no burst reads as rainbow confetti. Trace continuous
curved trails behind each ray as it slows, droops under gravity, and fades.
Keep spark heads at least 2.5 CSS pixels wide before fading, with feathered
edges and no hard rectangular cuts. Keep two or three bursts visible after the
opening, with a new launch every 0.85 seconds. Frame the greeting from the
sides on a wide screen. In portrait, place the side bursts between the greeting
and the tree, with a small burst above. On a short landscape screen, keep the
side bursts below the two-column greeting. Keep every text line clear. With
reduced motion, hold the three blossomed shells still without launch trails. Do
not use star shapes or decorative rings.

## Summer

**Pollen**: Use two warm colours for the summer particles of one stratum.
Do not add a third colour. More colours make the pollen read as confetti.

**Bridge**: Show the summer bridge as timber: separate planks, narrow
curved beams, and open wooden rails. Keep it in one static batch. Place
posts and supports in proportion to `SUMMER_BRIDGE_HALF_SPAN`, so the
full bridge follows changes to its span.

**Water**: Keep the river in `scenery/summer/distant-river.ts` flat on
the meadow floor, narrow, and meandering in broad bends under the
summer bridge arch and through a smooth valley in the near and far ridges
to the distant peaks. Do not add a separate raised hill behind the bridge.
Fill the valley floor behind the ground box inside the static bank batch.
Use one TSL water ribbon mesh with still, unequal paper layers in muted
blue tones. The darker and lighter banks have separate curved edges,
without mirrored stripes, moving boundaries, or wave crests. Keep the
paper grain subtle and fade the far tip into the valley colours. Keep
the arch and stream clear of the flat road, verges, and foreground tufts.

**Beehive**: Build the beehive in `animals/figures/beehive.ts` as a
2.5D wooden structure with four stand legs, a deep shelf, stacked honey
boxes, wrap-around seams, and a dark timber gable roof that overhangs
the cream (`CREAM`) gable front and back. Match the timber tone to the
summer bridge and fence so the roof stays clear against the birch canopy
behind it. Keep every front detail clear of the box face by at least
0.002 so the hive reads cleanly from side angles as well as straight on.
