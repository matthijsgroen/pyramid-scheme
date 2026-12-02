# Tile Art Brief — every piece the site map can draw

The commission list. `spritesheet-renderer-prep.md` says how the renderer works and why; this says **what to
draw**, one line per file, named specifically enough to hand over: which god the statue is, what the rubble is
rubble _of_.

Five ranks, and a rank is **whose tomb this is** — merchant, nobleman, priest, pharaoh, the gods
(`journeys.md` §4–§8 names them). A kind is a **silhouette**; the rank is its skin. That is what keeps the
fifth rank from costing as much to draw as the first.

## The contract

| Slot            | File                                 | Size         | Anchor                                                                |
| --------------- | ------------------------------------ | ------------ | --------------------------------------------------------------------- |
| Floor megatile  | `tiles/<rank>/floor.png`             | 448×448      | tiles both ways, world-aligned. `yarn make-seamless`                  |
| Wall face       | `tiles/<rank>/wall-face.png`         | 448×56       | tiles horizontally only; shown at its own 8:1, a cell tall            |
| Threshold sill  | `tiles/<rank>/threshold.png`         | 56×12        | laid across the way through, at a rank seam                           |
| Archway         | `tiles/<rank>/arch.png`              | 84×56        | middle transparent; jambs in the outer 14px each side                 |
| Chamber prop    | `tiles/<rank>/<kind>.png`            | 56×84        | **bottom-anchored**; the top 28 is headroom, used only by tall things |
| Multi-cell prop | `tiles/<rank>/<kind>.png`            | 126×84 (2×1) | as a prop, spanning its footprint: see below                          |
| Wall item       | `tiles/<rank>/<kind>.png`            | 56×28        | painted on the face band                                              |
| Floor scatter   | `tiles/<rank>/<kind>.png`            | 56×84        | flat on the floor, soft-edged; the PROP box, bottom-anchored          |
| Shared          | `tiles/default/<name>.png`           | varies       | not a rank: the explorer, the scarab                                  |
| Mechanism piece | `tiles/mechanism/<style>/<name>.png` | as its slot  | a lever, torch, plate, gate…: shared in `tiles/default/`, see below   |

**A multi-cell prop covers `cols` × `rows` cells and stands `tall` cells higher** (the kind's
`DECORATION_FOOTPRINTS` entry): 56 + 70 per extra column wide, 84 + 84 per extra row + 56 per `tall` high.
Bottom-anchored on its bottom row's floor line, its left edge on the anchor (north-west) cell's west edge.
Import with `--cells=COLSxROWS --tall=N`.

**A face is drawn a cell tall, at the 8:1 it is painted at.** Its gap between two rows is only 28, so the
renderer grows the face upward over whatever lies north of the gap (`FACE_GROW`) and the whole 448×56 file
shows unsquashed. Import with `--repeat=1`. Paint a dark base band along the bottom: with the shadow the
face throws on the floor, that band is what marks where the wall stands.

**The sizes above are MAP UNITS, not pixels.** A cell is 56 units; a painted file is drawn far larger and
`import-tile` resizes it into the slot. Everything else in the table — which slot,
which anchor, what has to tile — holds whatever the art turns out to be.

Fixed regardless of style: transparent background, an outline where a shape meets the floor and a contact
shadow under anything standing (that is what makes an object sit ON the ground in a top-down view, in any
medium), and the megatiles tiling. A missing file falls back to `default/`, then to a placeholder glyph — so
this list can land one file at a time and nothing breaks while it is half-drawn.

**A mechanism piece is the same object on every floor, drawn in a STYLE.** The lever, torch, plate, pipe hole,
sequence tile, gate, narrow passage, drop and sand lever are shared art in `tiles/default/`; a style repaints a
piece so it reads on the floors that use it — a bone lever and a bone pillar on the cave's dark rock. Each tileset
draws in one style (`MECHANISM_STYLE` in `src/app/SiteMap/mechanismStyle.ts`): `default`, `light`, `dark` or the
nested `light/bone`. A piece resolves deepest style first and falls back one segment at a time — `light/bone`,
then `light`, then `default`, then the placeholder — so a style needs only the pieces it changes.

Floors are not littered with icons: no door shows a mark. A door with several controls opens a board (the
gate face) with each owner's icon and mark; a torch or lever owning such a door wears a small chip at its
foot; painted controls (torch, lever, plate) draw no marker square. The sequence tile is sandstone with a
plain top; its glyph's colour is its state: dark not walked, light blue in order, red out of order. Water
is dense: the floor under a flooded cell is mostly hidden.

## The camera — one angle for the whole set

Every file is drawn from the SAME viewpoint, and the renderer pins it. A side wall seen edge-on is
`SIDE_W` = 14 units thick, and the strip of its top surface that shows above a face is `FACE_TOP` = 7. The
same 14 units of depth images as 7 going away from the viewer, so:

```
cos θ = 7 / 14 = 0.5   →   θ ≈ 60° off vertical, i.e. 30° above the floor
```

A fairly LOW camera, not a steep one. What follows from it:

- **Depth going away from you images at half its true size** (`cos 60°`). A surface facing UP — a floor, the
  top of a wall, the top of a beam, the lid of a chest — is squashed to half its depth, but keeps its full
  width.
- **Height images at nearly full size** (`sin 60°` ≈ 0.87). A surface facing the viewer is barely
  foreshortened.
- **So a square-section timber shows a top face about 0.58 as deep as its front is tall** — a visible band,
  not a sliver, and not a dominant plane either. That ratio is the single number to check a drawing
  against; a generated archway measured 0.28 and read as though seen from standing height.
- **Everything with height still shows its top.** Its absence is what makes a wall look like a painted line
  and an archway like a sticker.
- **There are exactly TWO planes in this world: facing the viewer, and facing up.** There is no third.
  A side wall is a flat strip with no face of its own, so nothing may show a left or right side, turn away,
  or be seen at an angle — every edge is horizontal or vertical. A block is two stacked rectangles: an
  up-facing band on top, a viewer-facing rectangle below. An archway drawn with a shaded inner reveal broke
  this, and read as wrong against its own wall while measuring correctly.
- **Never draw a surface the geometry hides.** A post's top is under the beam resting on it; asked for one
  anyway, a generator invents a capital to justify it.
- **Verticals stay vertical, horizontals stay horizontal.** An orthographic squash, never a vanishing
  point. Nothing is drawn from behind or three-quarter: one camera, or a room of objects disagrees with
  itself.

An earlier draft of this section said 25° off vertical, derived by assuming a wall is exactly one cell
tall. Nothing says that, and the assumption asked for arches seven times more top-down than the wall the
same document had already accepted.

## Writing a prompt — the rules a generation keeps breaking

Every one of these cost at least one roll. They are here, in the brief, rather than in a handover,
because this is the document open when a prompt is written.

**Draw a thing as an OBJECT when the slot holds an object.** The merchant's arch took eight rolls, and the
turn came when it stopped being "a doorway in a wall" and became "a wooden frame alone on magenta". A wall
drawn around the subject is a wall whose proportions the model picks, and it picked jambs a third of the
frame every time when a sixth was asked for. There is no wall in a doorway's picture.

**A reference image carries LAYOUT as strongly as it carries colour, and words do not beat it.** A
nobleman's arch given the nobleman's WALL as a style reference — with "do not copy its layout" written in
the prompt — came back as an 8:1 strip of wall with a doorway in it. Reference the thing whose SHAPE you
want (the previous rank's arch, for an arch) and override the material in words: material is the part a
reference gives up more easily. Say what the attachment is FOR, inside the prompt.

**A number a model cannot see is not an instruction.** "Slabs roughly 64x32 pixels" and "jambs a sixth of
the frame" were both ignored, repeatedly. Ask for COUNTS and for fractions of something visible in the
drawing — "exactly 7 slabs across", "the top face is the upper third of the block". Fix the rest at import
(`--repeat`, the arch's slot fitting), which is deterministic where a prompt is not.

**The projection has a NAME, and naming it is the whole instruction.** Everything below this paragraph
was derived the hard way — three-line depth rules, stacked-top rules, construction procedures, the
generator's own rule set — and all of it together took nine rolls on one jar rack and six on one statue.
What actually works is four phrases:

```
STYLE: Pure Cavalier Oblique Projection. 16-bit 2D top-down RPG perspective. Pure 2D parallel
projection with zero vanishing points; lines must never converge. Display exactly 50% flat front
elevation and 50% top-down elevation. All depth lines must extrude straight upwards along the
vertical Y-axis. Strictly hide all left and right side planes.
```

The whole prop prompt format sits in [starter-art-prompts.md](starter-art-prompts.md) §3a.

"Oblique projection" is the real term for what all those paragraphs were describing, so the model already
knows it and does not have to be taught it. "50% top, 50% front" fixes the tilt, "no sides" kills the
isometric rotation, and the 16-bit grid names the convention. Use those four phrases; keep the longer
material below only as the explanation of WHY, for a human reading this.

**A PROP is tilted more steeply than a WALL, on purpose.** The renderer's geometry fixes the wall at
half — `SIDE_W` 14 of thickness images as `FACE_TOP` 7 — and at that angle an object shows so little of
its top that it reads as a cardboard cut-out standing on the floor. Props therefore use depth at FULL
size: a point 10 units further back is drawn 10 units higher. A chest shows twice the top of the wall
behind it for the same real depth, and that is accepted: props and walls rarely sit edge to edge, and
the alternative is moving FACE_TOP, which means rebuilding four arches and re-importing five ranks of
wall art that are already approved.

**Say what the tilt IS, once, as a rule that generates every case.** Listing symptoms — no vanishing
point, no trapezoid tops, symmetrical, no side faces — is treating the disease one rash at a time, and
each new object finds a symptom the list did not cover. The projection itself is three lines:

```
HOW DEPTH IS DRAWN
This deliberately BREAKS the standard rules of 3D perspective. It is not how a camera sees and it must
not look correct to a photographer. Ignore everything you know about vanishing points and foreshortening
and follow these three lines instead.
Width is unchanged: something 10 wide is drawn 10 wide, wherever it sits.
Height is unchanged: something 10 tall is drawn 10 tall.
DEPTH GOES STRAIGHT UP THE PAGE AT HALF SIZE: a point 10 units further back is drawn 5 units HIGHER
on the page, and not one pixel to the left or right.
```

Everything else follows and can be checked against it: a box 20 deep shows a top band 10 tall and
exactly as wide as its front; the band's back edge equals its front edge, because nothing moves
sideways with depth; verticals stay vertical; a circle lying on a top face is an ellipse half as tall
as it is wide. It is also what the renderer does — `SIDE_W` 14 of wall thickness images as `FACE_TOP` 7.

**Do not ask for a ROTATION. Ask the model to describe the projection, then hand its own words back.**
Every phrasing invented on this side lost: "30 degrees above the floor", "orthographic", "depth squashed
to half", and worst of all "rotate the object towards the camera until the top shows as a third" — which
is a request for 3D and was answered with 3D, converging uprights and trapezoid tops, three rolls running.

What worked was showing the model a picture that was right and asking it how to reproduce that view. It
named the thing, which is most of the value, and the rule set below is its own answer. Paste it verbatim;
a model follows its own wording better than ours.

**Only when the generation carries the view itself** — a floor, a wall face, an arch, any whole tile drawn
from words alone. **Never in a repaint over a scaffold.** There the render already IS the projection, and
this block becomes a second, competing description that the model follows instead of the picture: pasted
into the priest's wall shrine it flattened the cabinet to an elevation, because "NEVER show the side
(left, right, or inside) of any object" and "STRICT SYMMETRY" are both false of that scaffold, which shows
the inside of its opening and has deliberately unequal doors. A repaint prompt names material and nothing
else — see [prop-pipeline.md](../instructions/prop-pipeline.md) Step 3.

```
THE VIEW: FLAT ORTHOGRAPHIC HYBRID

NO PERSPECTIVE OR CONVERGENCE: There is no vanishing point. Nothing gets smaller as it goes back in
space. All vertical lines remain perfectly vertical and parallel. All horizontal lines remain
perfectly horizontal and parallel.

FRONTS AND TOPS ONLY: You may only show the exact front face of an object, plus the top face of
horizontal elements. You must NEVER show the side (left, right, or inside) of any object or part.

THE STACKED TOP RULE: If a horizontal part has a visible top, draw the top as a flat rectangular band
sitting directly above its front face. The top band must be EXACTLY THE SAME WIDTH as the front face
beneath it. It must be a perfect rectangle — it does not taper, it does not slant, and it is not a
parallelogram or a trapezoid. Simply draw a lighter rectangle directly on top of a darker rectangle.

STRICT SYMMETRY: The object must be perfectly symmetrical left-to-right. If one side shows a different
angle or more of its surface than the other, the view has incorrectly tipped into 3D.

NO DEPTH OR ROTATION ON THE Y-AXIS: The object faces perfectly square to the camera. Never angle the
object diagonally. Every edge is either strictly horizontal or strictly vertical, except for organic
curves (like the taper of a jar or a character's silhouette) which must still be drawn perfectly
straight-on.
```

It is missing one number, and this document has it: a top band is about HALF as deep as the front face
beneath it is tall (0.58, from the camera above). Add that line or the tops come out as slivers.

**Check a proportion at SLOT size before writing it.** "The cornice takes the top fifth, and its top face
is part of that" is five pixels in a 49-tall sprite: the model drew it and nobody could see it. The
merchant's working arch made its beam two fifths of the frame and the top face a third of THAT. Do the
arithmetic down to the slot.

**Proportions belong to the OBJECT, not the canvas.** The import trims to the drawn thing, so the frame's
own aspect is what reaches the slot — a 2:1 canvas with a margin gives a frame that is not 2:1. State the
ratio as measured from the outer edge of one part to the other.

**Never ask for a surface the geometry hides.** A post's top is under the beam resting on it. Asked for one
anyway, a generator invents a capital to justify it.

**Anything crossing the whole frame tiles into wallpaper.** A floor with one corner-to-corner crack repeats
that crack in every cell; a nobleman's ochre band across the paving became a red stripe every eight cells.
Only a wall's cap, base and dado may cross, because a face tiles in one direction and those bands are what
register it.

**A prop's size on the map is its ASPECT, not how big you draw it.** The import trims to the object and
re-seats it on the floor line, so the margins around it are thrown away: an object drawn small in a big
frame is simply scaled up. What survives is the shape. Drawn height in the cell is `56 x (height /
width)`, capped at the slot's 84 — so anything drawn 2:3 or taller fills the full 84 whatever it is, and
a merchant's household Bes came out 84 against the explorer's 70, taller than a person. To make a small
thing read small, draw it WIDER than 2:3: a lamp that should stand 40 units wants roughly 5:4, and one
that should stand a full cell wants 1:1.

**Detail below the slot's resolution is wasted.** At 40×70 a compass, vest pockets and the X on a map are
all gone. Simplify rather than embellish.

**The value clamp is the first thing dropped, and an outline instruction is what undoes it.** Asked to
outline, a model draws cel-shaded line art, and line art is all contrast. Say NO OUTLINES, and say what the
palette's two ends are.

**`--flatten` is a corrective, not a step in the recipe.** The merchant's wall needed 0.6 because it
arrived at median 129 against a target of 66. The nobleman's arrived at 104 against 111, and flattening it
out of habit pulled its cap and base away from spec and washed its frieze. Import at 0; reach for flatten
only when the numbers say the roll missed.

## The style

**Painted, generated well above map size and scaled down.** Settled on the merchant floor: an image model
draws at 2000² and `import-tile` resizes into the slot, so a file's own resolution stopped being a
question — only the map units below matter. `ART_IMAGE_RENDERING` is `"auto"` to suit it, and
`useMapZoom` keeps its smooth continuous zoom, which is what a painted set wanted anyway.

What painted means for a drawing, and every one of these was learned by measuring a failure:

- **No outlines on a surface.** Matte, soft brush texture, grit; an edge is a change of value, never a
  stroke. Asking a model to outline is asking it for cel-shaded line art, and line art is all contrast.
  Objects keep the soft darker edge and contact shadow that seat them on the floor — that is not an ink line.
- **A floor is background.** It sits behind the props and the explorer rather than competing. The merchant
  floor measures a p5–p95 luminance spread of 19, inside the palette's own slab band, nothing outside
  either end. Detail survives at 1:1 and disappears when the map is zoomed out; that is the target.
- **The palette is a clamp, not a suggestion.** Nothing lighter than the lightest object colour, nothing
  darker than the mortar. `yarn tile-stats` measures both ends and the hue drift before a file is imported.
- **Scale is fixed at import, not in the prompt.** A model cannot see the grid it draws at.
  `import-tile --repeat` shrinks and re-tiles; `--flatten` blends toward the rank's slab colour. The
  merchant floor came in at `--repeat=2.4 --flatten=0.65`.

**Variants**: `rubble.png`, `rubble-2.png`, `rubble-3.png`. Same kind, different drawing, picked per cell.
(**Needs building** — §5.)

## Colour, before the art

**Colour is decided in [visual-direction.md](visual-direction.md)**, and where this section and that one
disagree, that one wins. Each rank is a calm ground plus one saturated metal; master is the bar; rooms are
lit. The merchant is light warm limestone and whitewashed mudbrick with red ochre and turquoise — its
target palette is in the `starter/*` entries of [repaint-queue.md](../instructions/repaint-queue.md).

What holds from the palette test (`yarn generate-dummy-tiles --palettes`) is **value separation**: floor
against wall face, wall mass, outline, prop and marker. A pale floor is fine; a pale floor with props or a
wall face at its own value is not. `yarn rank-colour` measures a rank against master once its art is in.

Run both before drawing a rank, not after.

## 1. Surfaces — 4 per rank

| Rank         | Floor megatile                                                                               | Wall face                                                                                            | Sill                       | Arch                                             |
| ------------ | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------- | ------------------------------------------------ |
| **merchant** | trodden earth over limestone chips, spilled grain, jar rings, tally scratches                | mudbrick courses, flaking whitewash, tally marks, merchant seals, peg holes, awning brackets         | a worn mudbrick step       | timber lintel on mudbrick jambs, whitewash gone  |
| **nobleman** | dressed limestone slabs, ochre banding painted on, plaster patched at the joints             | full plaster, procession murals (banquet, hunt, granary), painted dado band                          | dressed limestone, painted | plastered jambs, painted lintel, a small cornice |
| **priest**   | dark basalt paving, natron dust, a water channel along one side, hollows worn at thresholds  | sunk-relief hieroglyph columns, mud-brick plugs with cord seals, censer soot, a star band at ceiling | basalt, hollowed by feet   | granite jambs, cavetto cornice, sunk-relief text |
| **pharaoh**  | black granite with faience inlay bands, alabaster panels, gold leaf in the joints            | gilded panels, cartouche friezes, electrum banding, faience tile registers                           | alabaster, gold-lined      | gilded pylon gate, winged disc over the lintel   |
| **gods**     | polished calcite lit from beneath, star-field inlay, seams stopping mid-slab, no dust at all | seamless ashlar, no tool marks, inlaid constellations, light leaking from the joints                 | a line of light            | an opening with no visible structure holding it  |

Both megatiles must survive being **cut by a wall at any offset** — masonry, veins, cracks, stains, courses,
inscription bands are all safe; anything with an outline the player expects whole is not, and belongs in §2–§5.

## 2. Chamber props — 16 kinds × 5 ranks

One per claimed room cell, drawn standing on the floor. **A `·` means the rank's pool does not author it** —
but draw it anyway if cheap: a pocket authored at one rank can sit inside a site of another, and two of those
exist in the world today, so `starter/sarcophagus.png` really can be asked for.

| Kind              | merchant                                                                                           | nobleman                                                                                           | priest                                                                                                       | pharaoh                                                                                 | the gods                                                                                      |
| ----------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| **statue**        | **Bes** — dwarf, lion mane, tongue out; **Taweret** — standing hippo; a ka-statue still half block | painted limestone **ka-statue of the owner**, seated, kilt and wig; **Hathor**, cow horns and disc | **Anubis** recumbent jackal on a naos; **Thoth** ibis-headed with palette; **Sekhmet** lioness with sun disc | gilded **Osiris** colossus, crook and flail, atef crown; **Horus** falcon, double crown | **Ra-Horakhty** falcon with disc; **Nut** arched and star-covered; **Ma'at** with her feather |
| **shrine**        | goods niche with a Bes figure and a lamp                                                           | miniature false-door stela with an offering table before it                                        | **naos, doors shut**, cord-sealed                                                                            | gilded shrine, Anubis couchant on the lid                                               | **a window on the cosmos** — night sky inside                                                 |
| **sarcophagus**   | · plain wooden coffin, undecorated, propped upright                                                | anthropoid wooden coffin, painted face, yellow ground                                              | priest's coffin, corded, crossed arms                                                                        | gold-inlaid stone, lid ajar, cartouche band                                             | open, empty, radiant                                                                          |
| **jarRack**       | **wine and oil amphorae**, mud-stoppered, wooden rack, ink dockets                                 | estate jars labelled by year and vineyard, one tipped                                              | **four canopic jars** — Imsety human, Hapi baboon, Duamutef jackal, Qebehsenuef falcon                       | sealed gold vessels, alabaster ointment jars                                            | vessels holding nothing                                                                       |
| **offeringTable** | market table, balance scales, weights, a heap of grain                                             | dining table laid: bread cones, roast duck, figs, a wine jar                                       | **altar** with a libation channel cut in it, bread and incense                                               | tribute laid in state on a gilded table                                                 | a slab with no supports, offerings hovering                                                   |
| **basin**         | water jar on a wooden stand, dipper cup                                                            | ablution basin, painted rim                                                                        | **sacred pool**, steps down into it, natron crust at the waterline                                           | libation basin, alabaster, gold rim                                                     | pool with stars in it, no bottom                                                              |
| **shelf**         | mudbrick shelving: linen bundles, sealed jars, a tally ostracon leaning                            | linen press, folded sheets, a mirror case, paired sandals                                          | **papyrus rolls** in a cedar rack, ends clay-sealed, one unrolled                                            | tribute shelf: gold vessels, lapis inlay boxes                                          | ledge of grown calcite, things resting on nothing                                             |
| **chestProp**     | reed baskets and a rope-handled crate, stoppered jars on top                                       | sealed chest, wax seals on a knotted cord, painted panels                                          | relic box, cedar, seal intact                                                                                | gilded chest, cavetto lid, inlaid cartouche                                             | reliquary of light                                                                            |
| **lamp**          | single-wick pottery lamp on a stool                                                                | bronze lamp stand, shallow oil bowl                                                                | **tall oil-fed stand**, papyrus-column shaft                                                                 | gilded lamp tree, several wicks, alabaster shades                                       | lights with nothing holding them                                                              |
| **hanging**       | patched awning cloth on a pole                                                                     | linen hanging, dyed border                                                                         | **veil before the shrine**, folded back on one side                                                          | gold-shot curtain, weighted hem                                                         | a curtain of aurora                                                                           |
| **pillar**        | timber prop holding the roof, wedges at its foot                                                   | palm column, painted capital                                                                       | papyrus-bundle column, sunk relief on the shaft                                                              | gilded column, cartouche band, faience inlay                                            | column of light                                                                               |
| **brazier**       | cold ash in a clay dish                                                                            | lit and smoking on an iron tripod                                                                  | **censer on a chain**, incense smoke                                                                         | gold, burning low, hieroglyph frieze                                                    | cold light, no flame                                                                          |
| **rubble**        | mortar spill, broken mudbrick, potsherds                                                           | plaster fall, painted fragments face-up                                                            | collapsed door plug, cord-seal fragments, natron crust                                                       | shattered alabaster, gold-leaf flakes in the dust                                       | stone shattered from within, edges still lit                                                  |
| **pit** ⛔        | · no rank authors a hole any more — see below                                                      | ·                                                                                                  | ·                                                                                                            | ·                                                                                       | ·                                                                                             |
| **mat**           | reed matting, frayed, one corner curled                                                            | reed mat, dyed border                                                                              | rush mat before the altar, worn through in the middle                                                        | · gold-threaded mat                                                                     | · a mat of woven light                                                                        |
| **crystal**       | · calcite lump part-cut from the wall                                                              | ·                                                                                                  | natron and quartz crust in a cut                                                                             | ·                                                                                       | **calcite cluster lit from inside**                                                           |

**⛔ A HOLE IN THE FLOOR MEANS A WAY DOWN, so `pit` is not authored any more.** A staircase is a way to
the floor below and the player can take it; a pit was scenery they could not, and the two are the same
picture — a dark opening in the paving — told apart only by which of them happens to have a ladder in
it. Seven rooms in the world already stood one beside the other. Rather than paint a distinction the
player has to learn, the hole belongs to the stairwell alone.

`starter/pit.png` and `expert/pit.png` are painted and stay in the repository unused: if stair art
turns out to read differently enough, restoring the kind is three lines in the specs. `prim_pit` keeps
a `--contents=plain` that leaves the ladder and its pole out — which is what a pit WOULD need if it
ever came back, and the render that settled this shows why the tile was weaker for it: what is left is
a dark rectangle with four stones at its lip.

## 3. Wall items — 8 kinds × 5 ranks, plus the two holes

Painted into the face band above a cell — bounded things that hang **on** a wall.

| Kind           | merchant                                                 | nobleman                                        | priest                                                | pharaoh                                           | the gods                                          |
| -------------- | -------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------- |
| **niche**      | **goods niche** — jars and bundles on a mud shelf        | lamp niche, soot fanning above it               | wall shrine niche, cord-sealed doors                  | **offering niche**, gilded surround               | a niche holding one star                          |
| **stela**      | rough limestone slab, a name scratched on it             | **false-door stela**, painted, offering formula | sunk-relief: the dead before Osiris                   | granite, cartouches, gold leaf in the cuts        | a stela of light with nothing written on it       |
| **sconce**     | peg with a lamp hung on it                               | bronze bracket and oil lamp                     | **hanging lamp on a chain**                           | **bronze mirror sconce**, disc catching the flame | crystal bracket, light with no lamp               |
| **veil**       | sacking hung on a cord                                   | linen drape on a rail                           | **veil rail and veil** before the shrine              | gold-shot drape, weighted                         | aurora on a rail                                  |
| **wallShrine** | mud niche with a Bes amulet                              | painted shrine box                              | **wall shrine**, doors ajar, lamp lit inside          | gilded shrine, winged disc above                  | a shrine that is only an opening                  |
| **tallyBoard** | **tally board** — scratched strokes, a plank on two pegs | estate ledger board, ink columns                | ostracon board, hieratic in red and black             | inventory in gold on a black panel                | a board of moving figures                         |
| **mask**       | plaster face-cast, unpainted                             | painted cartonnage face                         | jackal-headed ritual mask on a peg                    | **gilded mask**, lapis stripes                    | a face of light                                   |
| **starShaft**  | ·                                                        | ·                                               | slot in the ceiling with a star band round it         | ·                                                 | **star shaft** — a slot on the night, stars in it |
| **breach** ⭑   | robbers' hole punched through mudbrick, plaster fallen   | plaster hacked through, mural cut in half       | **plug removed**, cord seal hanging, dark void behind | pried-off inlay, sockets left in the gold         | a crack with light coming through it              |
| **plug** ⭑     | mud-brick fill, hand-smoothed                            | plastered-over doorway, outline showing         | **mud-brick plug, cord seal intact**                  | granite blocking stone, half-lowered              | an opening that closed itself                     |

**formulaPanel** is one painting for every rank (`default/formulaPanel`): a lying stela with one empty
register, where the reading screen writes the things given away. Placed only by the four formula rooms.

⭑ = new kind, no code change needed — `WallDecorationKind` takes them and the pools author them.

**The priest's cloth is SEE-THROUGH, and no other rank's is.** His veil and his hanging are rendered
`--alpha-cloth=0.6`, so the wall behind shows through the linen; the merchant's patched awning, the
nobleman's dyed hanging, the pharaoh's gold-shot curtain and the gods' aurora are all heavier and stay
opaque. It is a property of the RANK, not of the kind — thin bleached temple linen against everyone
else's weave — so a new cloth tile inherits the rank's setting rather than deciding for itself.

Nothing about it reaches a prompt. The transparency lives in the scaffold (`renderProp.py`, `--alpha-<part>`)
and arrives through the mask, because `import-tile --mask` multiplies alpha rather than thresholding it.
It moves no edge either, so it can be turned on or off on a tile that is already painted without
re-rolling the art. Where cloth doubles over itself the layers multiply and the fold reads denser, which
is the effect the prompts ask the paint for and now get for free.

## 4. Floor scatter — what is lying about

Props stand one per room, on a cell the player never walks on. Scatter is the opposite: small stuff
strewn where the player DOES walk, corridors included, several to a floor, drawn under the props and
under the explorer so you pass over it.

The layer is `src/app/SiteMap/floorScatter.ts`. It places off the floor's own shape and its site id
rather than off an authored pool — nothing names a scatter kind in a spec — in two passes, because the
two sorts are not the same thing. A CHAMBER is dressed on its own floor, two pieces on the cells of its
footprint, furnishing included; the PASSAGES get ground, sand and rubble only, because a mat belongs in
a room someone lived in.

Walking the cells instead of the chambers is the mistake to avoid, and it was made twice: a claimed
cell is `type: "empty"` in the grid, since a claim is a render-time fact, so a chamber's floor is
invisible to anything that iterates `grid.cells` for rooms and corridors. Measured that way, 8% of the
world's 1475 chambers had any scatter at all. Walking the chambers: 100%, 1.84 pieces apiece, 22 pieces
a floor.

Neither the owner's own cell nor the cell carrying the room's prop is dressed — the first holds the
room's icon and the second its furniture. Dressing lies on the floor around what the room is for.

Scatter uses the PROP box (56×84, bottom-anchored on the cell's floor line) rather than a slot of its
own, so `import-tile --slot=prop` imports it and nothing new was needed in the importer. Flat art only
fills the lower part of that box, so nothing reaches the wall band a prop's headroom is for.

| Kind         | What it is                         | merchant                                        | nobleman                                 | priest                                | pharaoh                               | the gods                         |
| ------------ | ---------------------------------- | ----------------------------------------------- | ---------------------------------------- | ------------------------------------- | ------------------------------------- | -------------------------------- |
| **sand**     | a drift blown in                   | fan of sand through a breach, footprint-scuffed | sand over a threshold, swept to one side | sand and natron crust in a corner     | fine sand in the joints of the paving | no sand at all — a clean seam    |
| **planks**   | timber left behind                 | sledge runners, a broken ladder, rope coil      | scaffold poles, lashings still knotted   | coffin trestles, a snapped pole       | gilded prop, split                    | ·                                |
| **sherds**   | pottery broken where it fell       | jar smashed, mud stopper rolled aside           | wine cup shattered, a stain under it     | broken canopic lid, seal fragments    | alabaster splinters, gold flakes      | glass that fell without breaking |
| **plunder**  | a robbery, mid-act                 | basket tipped, contents gone                    | shabti box smashed, figures spilled      | mummy wrappings pulled out and heaped | pried chest, lid split, inlay sockets | an emptiness with a shape        |
| **stain**    | something spilled long ago         | oil pooled and dried black                      | wine, sunk into plaster                  | resin and natron, crusted white       | scorch under a lamp tree              | a spill of light                 |
| **tilework** | a patch of the floor that is finer | one salvaged tile set into the earth            | ochre band painted across the slabs      | faience panel, tiles missing from it  | inlay panel, lapis and gold, complete | star-field inlay, still moving   |

## 4a. The cave tileset

`cave` is a tileset, not a rank: the starter tomb's first level draws from `tiles/cave/`, dim and cool where the
starter is warm and daylit. It has the four surfaces (floor, wall face, threshold, encounter wall) and its own
furniture, authored in the tomb's `decorations` and `wallDecorations` pools. A kind is a silhouette and the
tileset is its skin, so the shared kinds are the same slots as every rank's.

| Kind            | Slot                        | What it is                                                              |
| --------------- | --------------------------- | ----------------------------------------------------------------------- |
| **basin**       | chamber prop 56×84          | a still, clear rock pool with a wet rim                                 |
| **pillar**      | chamber prop 56×84          | a dripstone column, stalactite and stalagmite grown together            |
| **rubblePile**  | chamber prop 56×84          | a rockfall of broken limestone                                          |
| **pit**         | chamber prop 56×84          | a sinkhole, a dark shaft                                                |
| **crystal**     | chamber prop 56×84          | pale selenite blades growing from a rock seam                           |
| **brazier**     | chamber prop 56×84          | an old campfire: a ring of stones round ash, someone camped here before |
| **stalagmite**  | chamber prop 56×84          | a cluster of low stone cones                                            |
| **puddle**      | floor scatter, prop box     | flat, glossy, soft-edged water on the rock                              |
| **bones**       | multi-cell prop 2×1, 126×84 | an old animal skeleton half in the sand                                 |
| **roots**       | wall item 56×28             | roots coming through the ceiling and down the face                      |
| **stalactites** | wall item 56×28             | a fringe of stalactites along the face top                              |

`puddle` and `bones` are authored in the pool like `mat`, and are flat, so they draw on the lower part of the
prop box; `bones` lies across two cells, and a room with no two free cells side by side stands a one-cell
kind from its pool instead. Their masters are in `art/masters/`.

## 4b. The Sphinx tileset

`sphinx` is a tileset, not a rank: the inside of the Great Sphinx draws from `tiles/sphinx/`, warm, dim and still,
lamplit with no daylight shaft. It is cut from the plateau's own bedrock, layered limestone swept clean of the sand
that buries the outside, so nothing in it is laid: no slabs, no bricks, no joints. It has the four surfaces:

| Surface            | Slot        | What it is                                                               |
| ------------------ | ----------- | ------------------------------------------------------------------------ |
| **floor**          | floor tile  | bedrock dressed flat, chisel strokes one way, soft strata, a little sand |
| **wall face**      | face band   | the same rock cut straight down, soft layers worn back, hard ones proud  |
| **threshold**      | sill        | a low step left standing in the living rock, worn by feet                |
| **encounter wall** | whole panel | the rock wall with one broad rectangle dressed smooth, left plain        |

Palette: floor `#8a7556`, wall `#b9a179` with top `#d8c49c` and shadow `#5e4c36`, outline `#2a2117`. The
inscription itself is drawn by the reading encounter over the dressed rectangle, never painted into the wall, so
the panel prompt forbids signs, carving and figures. The prompts are in `docs/instructions/repaint-queue.md`
("The Sphinx — four"). Until they are painted the floor draws placeholder tiles and an encounter shows the card
colour.

## 5. What has to be built for §3–§4

| Needed for                | Change                                                                                                                                                                                     | Size  |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----- |
| `breach`, `plug` (§3)     | two names in `WallDecorationKind`, two entries per rank pool                                                                                                                               | tiny  |
| Variants (`rubble-2.png`) | resolve `<kind>-N` from the asset glob, pick per cell by the same positional hash the props use — the prep doc already sketches it                                                         | small |
| Floor scatter (§4)        | **built** — `floorScatter.ts`, deterministic cells off the floor's shape, drawn over the floor and under props. No pool field: a kind is placed by RULE, not authored, so a rank is a skin | —     |
| Statues by name           | nothing — three statue variants per rank is exactly what the variant pick above is for                                                                                                     | —     |

## 6a. The prompts

The merchant rank's 23 prompts are written out in
[starter-art-prompts.md](starter-art-prompts.md), with the palette, the view, the aspect per slot and the
import command. Generate the floor first and reuse it as a reference image, or 23 files come out of 23
different tombs.

## 6. Counts, and what to draw first

| Group                                                      | Files    |
| ---------------------------------------------------------- | -------- |
| Surfaces (§1)                                              | 20       |
| Chamber props (§2), all ranks × all kinds                  | 80       |
| Wall items (§3), 8 existing kinds                          | 40       |
| The two holes (§3)                                         | 10       |
| Floor scatter (§4)                                         | 30       |
| Variants — statue ×3, rubble/sherds/sand ×3 each, per rank | ~40      |
| Shared: explorer ×3, scarab                                | 4        |
| **Total**                                                  | **~224** |

Today **123 placeholder files** exist for the slots that already resolve, all generated
(`yarn generate-dummy-tiles`), all deliberately crude.

**Draw the merchant first, end to end** — it is the rank the player meets, and it is the shortest way to find
out whether the whole idiom holds: 4 surfaces + 15 props + 4 wall items + 6 scatter = **29 files**. Everything
else in this document is that same list four more times, with better stone.

## §9 Growth — what an overgrown floor is made of

Ten tiles, all `--tier=default`: one skin for every rank, because a condition is a thing that has got
into a site rather than a property of its masonry. Three slots and a ground.

| slot                                                    | members                                              |
| ------------------------------------------------------- | ---------------------------------------------------- |
| floor joints (`growth`, 22×22)                          | `overgrown` tuft · `-flowers` · `-scrub` · `-fronds` |
| wall band (`growthWall`, 22×34)                         | `-wall` root · `-creeper` · `-curtain`               |
| chamber floor (`growth`; `canopy`, 110×110, for a tree) | `-plant` · `-palm` · `-ferns`                        |
| the ground (`drift`)                                    | `-grass`                                             |

**A plant is drawn from ABOVE, not from the side.** This is the rule the family cost the most rolls on.
The 30° camera in §2 describes FURNITURE — a jar rack, a timber post, things with a front. A plant grows
out of the floor and the floor is what the player is looking at, so a plant is drawn nearly overhead: a
rosette whose leaves radiate in every direction, the ones pointing toward and away from the viewer
foreshortened, nothing standing up out of the picture. An upright clump seen from the side reads as a
cut-out propped on the paving, and is what every wrong roll of these had in common.

**They carry their own light, and every other tile in this game does not.** A prop is matte and the
renderer lights it. A plant is painted lit — from the FRONT and slightly above, never from a side, because
the renderer turns and mirrors these sprites at random and a lit flank would land on the wrong side in
half the cells. Front light survives the mirror.

**They are painted with real contrast and real colour, and `tile-stats` objects.** The tool asks whether a
tile sits inside the stone's own value band, which is the right question for a chest cut from that rock
and the wrong one for something alive. Take its `p50` seriously — a plant belongs near its neighbours in
lightness — and ignore its verdict on the span and the warmth. Flat, in-palette plants were tried first
and are why this is written down.

**Each bakes its own contact shadow**, as every prop does, or it reads as a sticker however well it is
lit. Contact carries no direction, so it belongs in the tile where a highlight would not.

**The ground is the quietest thing on the floor.** `-grass` lands under the paving it covers and under the
plants that stand on it — measured, because as painted it came back brighter than both, and a ground
cover that outshines its plants swallows them. It brings no stone of its own: the gaps between its
cushions are keyed to holes the real floor shows through, so two grids of slabs never overlap.

**It is GRASS, and the blade edge is the point.** A ground cover for a floor has to say "you may walk
here" at a glance. A rounded pooled shape of green says the opposite — it reads as something spilt, and a
player who reads the floor as a hazard walks around it. A mat of blades cannot be mistaken for a fluid,
which is the whole reason this tile is drawn as grass rather than as a cushion of moss.

## Explorer poses

### Carrying a stone

Made by editing the walking sheet (`art/README.md`, "The explorer"), not by drawing him again. This needs
the large walking poses, which are made once.

```
yarn build-sheet /tmp/walk.png explorer-s explorer-n explorer-e --from=art/masters/explorer
# generator: the edit below, on /tmp/walk.png
yarn cut-sheet ~/Downloads/carry.png --out=/tmp/carry --rows=front,back,side --min=0.8
# keep each cut as art/masters/explorer/explorer-carry-{s,n,e}-<n>.webp, then import each:
yarn import-tile art/masters/explorer/explorer-carry-s-1.webp --tier=default --name=explorer-carry-s-1 --slot=explorer --filter=smooth
```

The edit:

```
Edit this sprite sheet. Keep the same character, outfit, palette, layout, spacing and number of frames,
and keep each frame's leg pose. Change only this: he carries a rough limestone block, about the size of a
large loaf, hugged to his chest in both arms, leaning back slightly under its weight. His lit torch is
tucked over his right shoulder into the pack strap, flame above his head. Same flat magenta background.
```

### Riding a zipline

Made by editing the walking sheet (`art/README.md`, "The explorer"), the way the carrying set is made. It is
one pose per facing, so build the sheet from the first walking frame of each:

```
yarn build-sheet /tmp/one-each.png explorer-s-1 explorer-n-1 explorer-e-1 --from=art/masters/explorer
# generator: the edit below, on /tmp/one-each.png
yarn cut-sheet ~/Downloads/zip.png --out=/tmp/zip --rows=front,back,side --min=0.8
# keep front-1, back-1, side-1 as art/masters/explorer/explorer-zip-{s,n,e}.webp, then import each:
yarn import-tile art/masters/explorer/explorer-zip-s.webp --tier=default --name=explorer-zip-s --slot=explorer --filter=smooth
```

The edit:

```
Edit this sprite sheet. Keep the same character, outfit, palette, layout and spacing. Change only the
pose: he hangs from a wooden zipline handle gripped in both raised hands, the handle at the very top of
the frame, legs tucked up, body swung slightly back. His lit torch is tucked over his right shoulder into
the pack strap, flame beside his head. No cable drawn. Same flat magenta background.
```
