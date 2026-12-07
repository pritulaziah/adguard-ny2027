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

**Spring deer**: Place the former winter deer beside the spring pond. Preserve its
profile head, warm spotted coat, leaf-shaped ears, thin branched antlers,
and proportions. Keep all four legs behind the rounded torso, with darker
far legs and hooves inside the ground shadow. Use its bow and ear flick.

**Winter reindeer**: Use a dark cocoa silhouette, an arched neck, tapered
pale lower legs, a short cream tail, and a scalloped cream neck ruff. Keep
the four legs apart, with soft bends at the rear hocks and small rounded
dark hooves. All four legs use the same warm pale paper, without alternating
dark and light cuts. Give the antlers two unequal sweeping branching cuts with
forward brow tines. Use dark walnut paper, with a darker far antler.
Keep the head in profile with one clear eye, a pale muzzle, and a dark nose.
The head and antlers make one slow nod, followed by an ear flick. Keep the
thin paper layers separate.

**Spring badger**: Place a small cub opposite the fox. Keep its body low
and broad, with four short dark legs, a short tail, and a grey coat. Its
height stays below three quarters of the fox's height. Use a cream face
with two long dark stripes from the ears towards the muzzle. The head
makes one small nose dip. Keep the flat paper cuts and separate depth
bands. Do not add a mound, clothing, or fur texture.

**Ladybirds**: Three small ladybirds crawl on the spring ground: one by
the fox and badger, two by the pond stop. Use red, orange, and golden yellow
wing paper, with small dark heads, six short legs, and dark spots. Use a
round, flat paper profile in the same XY plane as the snails, with layered
wings and a thin dividing line. Keep that drawing facing the reader at all
times. Keep the feet on the ground and the legs close to the shell.
Keep each ladybird below 0.25 world units wide and 0.16 high, visibly smaller
than a snail.
The three independent crawl paths stay within 0.13 units of their spots.
Move only along X and mirror the drawing at a turn. Keep depth and height
fixed; do not rotate the beetle into the ground plane or scene depth.
Use one instanced mesh, preserve normal frustum culling, and keep the rest
poses with reduced motion. Ladybirds have no figure controls.

**Snails**: Three small snails crawl on open ground at autumn stops 7, 8,
and 9. Keep each below 0.55 world units wide and 0.3 high. Each snail uses
one paper mesh with a terracotta, ochre, or chestnut shell, one dark spiral,
a warm beige body, and two short eye stalks. Use warm autumn paper for both
the shell and body. The crawl stays within 0.18 units of its spot
and turns at the ends. Keep normal frustum culling and hold the rest pose
with reduced motion. Snails have no figure controls.

**Goat**: Keep the summer goat cream, with swept horns, long ears, dark
hooves, and a small pointed beard. Turn the face toward the reader so both
eyes and both nostrils stay visible. A short nod moves the head as one cut.

## Scene depth and figure controls

Keep the straight road and van on one shared depth, behind the near figures.
Place animals and small props in close front and rear groups. Leave gaps
between the groups. The rear figures stay near the trees and retain readable
silhouettes. The foreground must leave the van and story copy clear.

Figures have no question marks, badges, tooltips, or fact popovers. A press or
keyboard activation starts the paper gesture. Keep the control live while the
van moves, so a figure answers during the ride too. Show a focus outline only
during keyboard use.

## Phone frame

A phone held upright gets its own composition. Key it on the shape of the
frame, not on a screen width: the width-to-height ratio is below 0.6. A
portrait tablet and a landscape frame keep the wide composition.

Put the whole story copy in one centred block at the top of the frame. Keep
the road and the van below the copy, never under it.

The sky moves into the free band between the copy and the diorama. Drop the
sky decor as one group, so the sun, the moons, the stars, and the clouds keep
their spacing. Lift the flock into that band. The birds fly above the low sun
and clear the copy. Do not move one cloud or one moon on its own.

`year/camera/camera.ts` marks the phone frame. `scenery/sky/sky-frame.ts` moves
the sky. `app.css` moves the copy.

A rotated phone keeps one column too. Put the block on the diorama line, with
its bottom edge at 39% of the frame height, so no line leaves the top edge and
no line covers a figure. Take every size from the frame height until the card
fits, and hold the title on one line. Do not split the card into columns.

## Finale depth

All three mascots stand on the far row, behind both edges of the straight
road and in front of the tree. Their sprites and ground shadows share the
same depth. The passing van must cover the mascots wherever their silhouettes
overlap. Keep the gift groups on distinct rear and foreground planes, with
the road clear between them. Keep the three mascots close to the tree so the
final group reads as one compact scene.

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
side bursts below the greeting. Keep every text line clear. With
reduced motion, hold the three blossomed shells still without launch trails. Do
not use star shapes or decorative rings.

## Summer

**Pollen**: Use two warm colours for the summer particles of one stratum.
Do not add a third colour. More colours make the pollen read as confetti.

**Meadow spacing**: Spread the five warm paper butterflies across all three
summer stops, on both sides of the road. Keep separate flight patches at
different heights. Place one hay bale by the sheep's fence and one in the
cow's meadow. Leave the bear and hive clear of hay.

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

**Beehive**: Keep a flat paper hive in the rear summer meadow, behind the
bear. Use thin honey-coloured box faces, two timber legs, a cream gable,
and a sage-green roof. Keep the box faces, seams, entrance, and emblem in
separate paper depth bands. Do not give the boxes or roof full timber depth.
Two small paper bees hover beside the hive.
