# The repaint queue

Every prompt still owed to the generator, with what to attach to each. One heading per tile, in the order
worth doing them. Entries are DELETED as they land, so the length of this file is the size of the backlog;
what each finished tile ended up needing is recorded in its `art/rebuild.sh` line instead.

**`yarn repaint <key>`** does the fetching for you: it copies that entry's prompt to the clipboard and
reveals both attachments in the Finder, ready to drag. `yarn repaint` with no argument lists every key
still owed. It parses THIS file, so a prompt edited here is the prompt that gets pasted — there is no second
copy anywhere.

It lists the story's characters alongside these tiles, from
[character-art-prompts.md](../game-design/story/character-art-prompts.md), under `portrait` and `ghost`.
Same handoff, different subject: an hour at the generator is an hour whichever kind of art it goes on.

The loop stays manual on purpose. Driving Gemini's web UI is against Google's terms, and the API bills per
image; neither is worth it for two dozen tiles, so the paste is done by hand and the script only saves the
searching — the right block out of nine hundred lines, and two files out of a folder of two hundred renders.

**A 2048x2048 SQUARE RETURN MEANS THE SCAFFOLD WAS NOT USED — re-attach it and roll again.** An edited
scaffold comes back at the scaffold's own aspect, 1686x2528 for a prop and 2912x1440 for a wall item; a
generation made from the prompt alone comes back square. The nobleman's three Anubis tiles all came back
2048x2048 and all three were re-staged into three-quarter isometric, which is what a prompt gets when
there is no geometry under it — `prop-pipeline.md`'s opening says a generator refuses this projection,
and the scaffold is the only thing that has ever made it obey.

A square return is also unimportable as it stands, whatever it looks like: the import scales the master
into the slot, and a 1:1 master in a 2:3 slot is a third out.

**EDGES THAT CONVERGE MEAN THE SAME THING — re-roll, and suspect the scaffold is too deep.** This set is
drawn in an oblique shear with no vanishing point: parallel edges stay parallel, and depth is carried by
a thing being drawn HIGHER, never smaller. The scaffold normally holds that on its own. It stops holding
it once the object gets DEEP: the drop's mouth was lengthened from 0.80 to 4.16 to make a vertical gap
span its run, and three rolls came back in one-point perspective — long sides tapering, then the whole
object rotated off-axis with a coping built round the mouth — where the same prompt against the shallow
mouth had painted flat and square every time. Saying "the sides are parallel, there is no vanishing
point" in the prompt did not save the second roll. The depth was put back and the shortfall moved to
the renderer instead. Length in an object is the thing this pipeline buys most dearly.

**Which is why every prompt here now opens by naming its FRAME** — portrait two by three for a prop,
landscape two by one for a wall item, "exactly as the reference", and do not re-compose it square. It is
the one non-material sentence a repaint may carry: naming the canvas is not naming the projection, which
is what the scaffold is for. The priest's naos is why it is in all of them rather than in thirteen — a
fresh chat with both files attached still answered from the words alone, and the sentence landed the very
next roll on the scaffold. A new entry gets the line too.

**How to use one entry.** START A NEW CHAT — a thread that has already done a tile is the commonest
cause of a re-roll, and `prop-pipeline.md` measures why, under "Working the loop". Then attach the two images it names, paste the fenced block verbatim, take the result
from the generator's DOWNLOAD (not a pasted image — a paste resizes 1686x2528 to 1334x2000 and the master
is what the repository keeps), and drop it in `~/Downloads`. The import line under each block is what turns
it into a tile; it is recorded here so the flags are not re-derived, but the brightness and saturation in it
are placeholders until the return is measured against the rank's floor with `yarn tile-stats`.

**Why every block repeats itself.** A block is the unit of use, so each one carries the whole prompt — the
background hex, the shadow hex, the do-not-move sentence. The rules behind them are in
`prop-pipeline.md` Step 3 and are not repeated here; the reason they appear in every block is that you
paste one block, not a block plus a preamble.

**The two attachments, and why they are those two.**

1. **The scaffold** — `~/tile-previews/<name>.png`. This is the geometry, the projection and the rank's
   colour, already correct. The prompt says nothing about any of it.
2. **A material reference** — `~/tile-previews/<tier>-plain.png`. NOT `<tier>-wall-panel.png`. The panel is
   the trap `prop-pipeline.md` records twice: a sparse scaffold pulls the reference's CONTENT into the
   picture, and the nobleman's lamp niche came back as his wall panel redrawn — four registers of
   procession and no niche in it anywhere. The priest's panel is worse, being solid hieroglyph columns.
   `<tier>-plain.png` is a crop of that rank's own floor: same palette, same brush, nothing in it to copy.
   It is the top-left 1638 of `art/masters/surfaces/<tier>-floor.webp` scaled to 1024:
   `magick <floor>.webp -crop 1638x1638+0+0 +repage -resize 1024x1024 ~/tile-previews/<tier>-plain.png`.

**What NOT to fix in a prompt.** An invented background and an invented shadow are both harmless — the mask
is the object alone, so both are discarded and Step 4 seats a rendered shadow instead. A part that has
MOVED is the failure to look for. For a scatter of many pieces the arrangement will drift anyway and that
is fine: ask for the material and let the mask decide the layout.

**STATUES ARE THE EXCEPTION, and only statues.** Every other entry here says keep every edge, because
every other scaffold hands over the object's real silhouette. A figure's does not: boxes cannot describe a
carved contour, and a generator will not leave one alone anyway. So a statue's scaffold is an ENVELOPE —
roughed-out stone, deliberately a little fat — and its prompt splits the difference explicitly: hold the
projection, the pose, the placement and the overall size; carve the contour freely; and cut INWARD only,
so the deviation lands inside the mask instead of being clipped by it. See `prim_statue`, and
`expert/statue` for the worked example.

**THE ONE SENTENCE EVERY OTHER ENTRY ENDS WITH DOES TWO JOBS, and dropping it costs you the second.**
"Keep every edge, every proportion and every silhouette exactly as in the reference image … and do not
change the angle it stands at" holds the SHAPE and the ROTATION together. Cut it to free a statue's
contour and the rotation goes with it: the first Anubis came back beautifully carved and completely
re-staged, its plinth swung round to recede into the distance in a three-quarter isometric view. The art
was excellent and the tile was unusable.

So a shape-free prompt has to nail the rest DOWN, in the words the general sentence used to cover for
free — the frame's aspect, that there is no perspective, which way the long axis of the base runs, which
way the figure faces, and that placement and size are unchanged. Releasing one constraint means writing
the others out explicitly, because they were never separate sentences.

**AND THE ENVELOPE HAS TO SAY WHICH SLAB IS THE ANIMAL.** The second Anubis held the frame, the
projection and the facing — every rule above worked — and still came back wrong: the jackal had shrunk to
a third of its size and the plinth had grown into a tall pedestal. Cause was the model, not the words. A
rough slab of body sitting flush on a rough slab of plinth, both painted the rank's one stone, is a single
mass, and the generator resolved it by reading the body AS pedestal and carving a small jackal on top.

`prim_statue` now marks the figure a different PART from its base, so the scaffold arrives told apart —
`prim_niche`'s rule, and the reason a marked primitive marks all of itself. This is the failure mode a
loose prompt invites: the freer the paint, the less ambiguity the geometry may contain.

**AND A HUMAN FIGURE'S BARE FLESH IS THE THING THAT BREAKS THE STYLE.** The nobleman's ka-statue came
back a cartoon character twice and two rounds of sharper wording changed nothing, because the wording was
never the fault: measured against the fifteen landed props at that rank, the return sat inside the
distribution on mask overlap, colour-share, saturation and brush texture alike. What was different was
the subject — the only tile in the set with a bare torso, arms, knees and separated toes. Painted skin is
a large saturated mass with no equivalent anywhere else in a rank, and at 56 units it is what makes a
carved object read as a person. Clothe the figure, or leave its stone unpainted. The roll after that
landed. `prop-pipeline.md` has the numbers.

---

## Rank surfaces — seven

The floor, the wall face and the sill of the four ranks above the merchant, in the character of
[visual-direction.md](../game-design/visual-direction.md): ground plus metal, the floor darkening rank by rank
as the daylight does. They come BEFORE every prop in this file, because a prop is judged against its rank's
floor and wall and these are the floor and wall. These are SURFACES, not props — no scaffold, no mask. Each
block carries the whole preamble, the way the merchant's four did; the one attachment is a STYLE reference
whose colours the prompt tells the model to ignore.

| Rank             | Floor                                | Wall face                                      | Sill                                     |
| ---------------- | ------------------------------------ | ---------------------------------------------- | ---------------------------------------- |
| junior · copper  | light orange sandstone, `#e2a86f`    | mid-tone, legible murals, ground `#b88050`     | sandstone with a copper strip, `#c59261` |
| expert · silver  | light cool polished tiles, `#c9d0d6` | dark cool stone, sunk relief, ground `#7c8a98` | alabaster with a lapis line, `#b4bdc5`   |
| master · gold    | **dark** granite, `#57534b`          | **light**, gilded relief, ground `#c4ad7c`     | red granite with a gold band, `#806a5e`  |
| wizard · emerald | **dark** midnight nebula, `#161c38`  | **light**, calcite lit from behind, `#8fc4ab`  | green stone with a gold line, `#3f6b5c`  |

**Floor first, rank by rank.** A rank's floor attaches the cave's rock floor,
`art/masters/surfaces/cave-floor.webp`, for paint quality only: it is painted to the current standard and has
no slabs, so the generator takes no layout from it. Attached the merchant's floor, it copied his slab layout.
Each rank lays its stone its own way — junior large offset squares, expert a straight grid of squares, master
long slabs, wizard fitted polygons — so no two read alike. Once a rank's floor lands, its master is `art/masters/surfaces/<rank>-floor.webp`,
which is the file that rank's wall face and sill attach: they are painted against the new ground. Painted
before the floor, they would be handed the old one.

**The old masters are not attached.** `art/masters/surfaces/<rank>-*.webp` and `art/masters/tombWall/<rank>.webp`
are the placeholder-era art: dark grey-brown, basalt and verdigris, the mud this direction replaces. A reference
carries colour as strongly as it carries handling, and a floor entry could not attach its own old master anyway:
it is the path `--land` writes the return to.

**The colours in these blocks are TARGETS.** `tierPalette` in `src/app/SiteMap/tileMaterials.ts` still holds the
placeholder art's tokens for the surfaces that have not landed (junior's floor and wall face have; master's
granite is the exception, and the target here is the same stone). After a rank's floor and wall face land, the
ground tokens — `bed`, `slab`, `slabHi`, `slabLo`, `joint`, `wall`, `wallTop`, `wallBase` — are re-sampled
from the new art and `yarn rank-colour` is run for the props. A wall face holds no L\* step against the floor:
it is shown as painted, a cell tall at its own 8:1, and its dark base band and the shadow it throws on the floor
mark the edge — so a face is painted with that base band, and judged by eye on a real floor. Whether a rank darkens
its faces further is `faceNight`, a look chosen by eye per rank, never a number solved for.

**A sill sits between the floor and the wall in value**, or it reads as a hole in the paving rather than a
step across it. On a light rank that is a step darker than the floor; on a dark rank, a step lighter.
`--brightness` on the import, in whichever direction the ordering asks.

**What `--land` does with them**: a floor is made seamless both ways and a face along x before the import. A
face that comes back a third of 8:1 is laid three side by side first, as the Sphinx's are:
`magick band.jpeg band.jpeg band.jpeg +append wide.png`.

**An arch whose jambs come back leaning is fixed in the master, not re-rolled**: keep the roll's lintel and
replace each jamb with a straight crop of its own front face. `junior/arch` landed that way.

### `master/floor` — dark polished granite, gold dust in the joints

**Attach:** `art/masters/surfaces/cave-floor.webp` — the cave's rock floor, for paint quality only: it has no slabs, so it hands the generator no layout to copy

```
FRAME: square, exactly 1:1. A seamless floor texture filling the whole frame. Do not re-compose it as a strip.

Top-down dungeon game tile art for an ancient Egyptian tomb, New Kingdom period.
Rank: a PHARAOH's tomb, its galleries cut for ceremony — the fourth of five. Dark granite underfoot, gold
everywhere it is carried: gilded statues, gold-inlaid coffins, a gilded shrine, braziers. Cartouches, the
winged sun disc, uraeus cobras, a kheker frieze. Still and ceremonial, gold dust catching the light;
nothing living.
Lit for ceremony: the floor is dark stone, and every part of it is still readable — nothing sinks into
black.
HAND-PAINTED digital texture art: matte, visible soft brush texture, grit and fine speckle in the
surface, forms modelled with soft shading. Realistic materials, painted rather than drawn.
NO OUTLINES ANYWHERE — no black contour around anything, no ink, no cel shading, no vector look, not
a comic, not a cartoon. An edge is a change of value, never a stroke.
Palette, strictly: floor #57534b / #615c53 / #4e4a43 on a #4a4640 bed, joints #25221d,
walls #c4ad7c with #e8d4a0 tops and #6b4f12 in shade, gold #d9a93f with light #f5dc8e and shade #6b4f12,
red granite #806a5e.
Every colour comes from that list. The floor stone is nothing lighter than #77716a and nothing darker
than #141210; only the gold dust is brighter.
Dark and calm underfoot, the gold saturated and bright against it. The STONE stays quiet so the gold
can stand out on it.
No text, no letters, no watermark, no logo, no frame, no border, no vignette.
THE ATTACHED IMAGE IS A STYLE REFERENCE ONLY. Match its paint quality only — NOT its rough, broken rock: this floor is dressed and polished.
Do NOT take its colours, its layout, its lightness or its subject from it — the palette above is the only source of
colour.

Seamless top-down floor texture, viewed straight down.
Dark grey granite paving of LONG dressed slabs, ceremonial and polished. COUNT THE SLABS: each slab is
about a third of the frame long and a seventh of it wide, so three times as long as it is wide, laid in
courses running across the image, 7 courses down, each course's joints shifted by about a third of a slab.
Long, heavy, deliberate stones — not squares, not bricks, not small paving. Square corners — not rounded
rectangles.
The slabs BUTT AGAINST EACH OTHER. The joint between two slabs is a shallow GROOVE: a soft narrow shadow
where the surface dips and rises again — modelled, never a drawn line, never black. No slab has a contour
around it.
The slabs are DARK GRANITE, #57534b, varying from slab to slab across #615c53 and #4e4a43 so the bond reads
without the seams having to draw it. A fine salt-and-pepper grain of paler and darker crystals in every
slab, low in contrast. A soft polish, painted as a gentle lift in value, never a glare or a reflection.
Barely worn: a few softened corners showing the #4a4640 bed, one or two fine hairline cracks stopping at a
slab's edge. A little GOLD DUST #d9a93f settled in some of the joints and in a few hollows — tiny points,
never a line along a whole joint. Small, scattered, and few.
It tiles, so NOTHING crosses the whole image: no crack, stain or line of dust longer than an eighth of the
frame, and no feature touching two edges. Spread evenly — no corner busier than another.
Even lighting across the entire image, no hotspot, no vignette. Edge to edge texture.
```

**Prepare:** a laid floor whose courses run exactly to the edges is seamless as it comes, and `--land`'s make-seamless would crossfade it into doubled joints, as expert's grid did. If the courses meet themselves at the edges, save the download itself as the master, `art/masters/surfaces/master-floor.webp`, and run the Import line; if not, `--land` it.

**Import:** `yarn import-tile art/masters/surfaces/master-floor.webp --tier=master --name=floor --slot=floor --filter=smooth --key=none --repeat=2`

### `master/wall-face` — gilded relief under a kheker frieze

**Attach:** `art/masters/surfaces/master-floor.webp` — the pharaoh's NEW floor, as the style reference (paint `master/floor` first)

```
FRAME: a wide strip, exactly 8 times as wide as it is tall. Do not crop it and do not re-compose it square.

Top-down dungeon game tile art for an ancient Egyptian tomb, New Kingdom period.
Rank: a PHARAOH's tomb, its galleries cut for ceremony — the fourth of five. Dark granite underfoot, gold
everywhere it is carried: gilded statues, gold-inlaid coffins, a gilded shrine, braziers. Cartouches, the
winged sun disc, uraeus cobras, a kheker frieze. Still and ceremonial, gold dust catching the light;
nothing living.
Lit for ceremony: the floor is dark stone, and every part of it is still readable — nothing sinks into
black.
HAND-PAINTED digital texture art: matte, visible soft brush texture, grit and fine speckle in the
surface, forms modelled with soft shading. Realistic materials, painted rather than drawn.
NO OUTLINES ANYWHERE — no black contour around anything, no ink, no cel shading, no vector look, not
a comic, not a cartoon. An edge is a change of value, never a stroke.
Palette, strictly: floor #57534b / #615c53 / #4e4a43 on a #4a4640 bed, joints #25221d,
walls #c4ad7c with #e8d4a0 tops and #6b4f12 in shade, gold #d9a93f with light #f5dc8e and shade #6b4f12,
red granite #806a5e.
Every colour comes from that list. Nothing lighter than #f5dc8e, nothing darker than #2a2012.
Dark and calm underfoot, the gold saturated and bright against it.
No modern text, no Latin letters, no watermark, no logo, no frame, no border, no vignette.
THE ATTACHED IMAGE IS A STYLE REFERENCE ONLY. Match its paint quality and its texture. Do NOT take its
colours, its darkness or its subject from it — the palette above is the only source of colour.

Seamless horizontal strip of a gallery wall, seen straight on from the front at eye level.
The wall is LIGHT and catches the light: fine pale limestone dressed smooth and washed with gold, #c4ad7c,
a clear step LIGHTER than the dark granite floor in front of it, never darker. The blocks are large and
their joints barely show.
Along the top, a KHEKER FRIEZE: a row of small tied-reed finials, gilded, standing side by side the whole
width. Below it the wall is carved in low raised relief and gilded: a row of CARTOUCHE OVALS, about twelve
across the whole strip, each a rounded frame of gold rope whose inside is plain polished gold, nothing
written in it; between each pair of cartouches a rearing uraeus cobra, small. The gold #d9a93f is
saturated, lit to #f5dc8e on its raised edges and shaded #6b4f12 in its cut sides.
A plain dado of the same pale stone along the foot of the wall, edged with one thin gold line.
The very top edge carries a lighter cap #e8d4a0 where the wall's top surface catches the light; the very
bottom edge a darker base #6b4f12 where it meets the floor. Those two bands, the frieze and the gold line
run unbroken the whole width — they are the only things that do.
It tiles left to right: no cobra or cartouche different enough to be recognised twice in a row, no crack
or stain longer than an eighth of the strip.
Even lighting left to right, no hotspot, no vignette. Edge to edge texture.
```

**Import:** `yarn import-tile art/masters/surfaces/master-wall-face.webp --tier=master --name=wall-face --slot=face --filter=smooth --key=none --headroom=0.14`

### `master/threshold` — a red granite step with a gold band

**Attach:** `art/masters/surfaces/master-floor.webp` — the pharaoh's NEW floor, as the style reference (paint `master/floor` first)

```
FRAME: a wide strip, exactly 5 times as wide as it is tall, filling the frame edge to edge. Do not re-compose it square.

Top-down dungeon game tile art for an ancient Egyptian tomb, New Kingdom period.
Rank: a PHARAOH's tomb, its galleries cut for ceremony — the fourth of five. Dark granite underfoot, gold
everywhere it is carried: gilded statues, gold-inlaid coffins, a gilded shrine, braziers. Cartouches, the
winged sun disc, uraeus cobras, a kheker frieze. Still and ceremonial, gold dust catching the light;
nothing living.
Lit for ceremony: the floor is dark stone, and every part of it is still readable — nothing sinks into
black.
HAND-PAINTED digital texture art: matte, visible soft brush texture, grit and fine speckle in the
surface, forms modelled with soft shading. Realistic materials, painted rather than drawn.
NO OUTLINES ANYWHERE — no black contour around anything, no ink, no cel shading, no vector look, not
a comic, not a cartoon. An edge is a change of value, never a stroke.
Palette, strictly: floor #57534b / #615c53 / #4e4a43 on a #4a4640 bed, joints #25221d,
walls #c4ad7c with #e8d4a0 tops and #6b4f12 in shade, gold #d9a93f with light #f5dc8e and shade #6b4f12,
red granite #806a5e.
Every colour comes from that list. Nothing lighter than #f5dc8e, nothing darker than #141210.
Dark and calm underfoot, the gold saturated and bright against it.
No text, no letters, no watermark, no logo, no frame, no border, no vignette.
THE ATTACHED IMAGE IS A STYLE REFERENCE ONLY. Match its paint quality and its texture. Do NOT take its
colours or its subject from it — the palette above is the only source of colour.

A single polished granite step seen from straight above, spanning the full width of a doorway, with no
background.
It is ONE band of stone across the whole width: a soft shadow along its far edge where it drops to the
floor beyond, its own polished top surface across the middle, a soft shadow along its near edge. No object
sits on it and nothing crosses it end to end except those two edges and one gold band.
The stone is RED GRANITE, #806a5e, coarse-grained with darker and paler crystals — one long block, a step
LIGHTER and warmer than the dark grey granite floor either side of it, never darker.
Barely worn, a faint hollow in the middle where feet cross it. One band of gold leaf #d9a93f along its near
edge, bright, rubbed through to the stone only where every foot lands.
Even lighting left to right, no hotspot, no vignette.
```

**Import:** `yarn import-tile art/masters/surfaces/master-threshold.webp --tier=master --name=threshold --slot=sill --filter=smooth --key=none`

### `wizard/wall-face` — calcite lit from behind, light in the joints

**Attach:** `art/masters/surfaces/wizard-floor.webp` — the gods' NEW floor, as the style reference (paint `wizard/floor` first)

```
FRAME: a wide strip, exactly 8 times as wide as it is tall. Do not crop it and do not re-compose it square.

Top-down dungeon game tile art for an ancient Egyptian tomb, New Kingdom period.
Rank: the tomb of the GODS — the richest of five, not of this world. Deep night-green stone, translucent
calcite lit from behind, a field of stars like the sky goddess Nut's, emerald with gold. The stars, the
ankh, the Eye of Horus, Ma'at's feather. Motes of light rising; nothing living.
The floor is dark, and every part of it is still readable — nothing sinks into black.
HAND-PAINTED digital texture art: matte, visible soft brush texture, grit and fine speckle in the
surface, forms modelled with soft shading. Realistic materials, painted rather than drawn.
NO OUTLINES ANYWHERE — no black contour around anything, no ink, no cel shading, no vector look, not
a comic, not a cartoon. An edge is a change of value, never a stroke.
Palette, strictly: floor #161c38 / #1d2547 / #11162d on a #0c1124 bed, joints #080b18, nebula #3b2f6e / #27506f,
walls #8fc4ab with #d6f5e6 tops and #2c5a4a in shade, emerald #1f9e6b with light #9ee6c3 and shade
#0d4a33, gold #e3c46a, green stone #3f6b5c.
Every colour comes from that list. Nothing lighter than #e6faf0, nothing darker than #0a1a15.
Deep and calm underfoot, the emerald and the gold bright against it.
No text, no letters, no watermark, no logo, no frame, no border, no vignette.
THE ATTACHED IMAGE IS A STYLE REFERENCE ONLY. Match its paint quality and its texture. Do NOT take its
colours, its darkness or its subject from it — the palette above is the only source of colour.

Seamless horizontal strip of a wall built of translucent calcite, seen straight on from the front at eye
level.
COUNT THE BLOCKS: exactly 3 courses stacked in the strip's height and 16 blocks across its width, each
course offset half a block from the one above. Square corners.
The wall is LIGHT: pale green calcite #8fc4ab, cloudy and banded inside, LIT FROM BEHIND so it glows
softly from within, a clear step LIGHTER than the dark floor in front of it, never darker. Each block is
a little brighter in its middle and a little deeper toward its edges.
THE LIGHT LEAKS FROM THE JOINTS: the joint between two blocks is a thin soft seam of brighter light
#d6f5e6 to #9ee6c3, painted as light coming through a gap, never a drawn line, never dark.
Along the top of the wall, a narrow band of deep emerald #0d4a33 set with small five-pointed gold #e3c46a
stars, evenly spaced, the sky of Nut; below it the calcite, plain.
The very top edge carries a lighter cap #d6f5e6 where the wall's top surface catches the light; the very
bottom edge a darker base #2c5a4a where it meets the floor. Those two bands and the star band run
unbroken the whole width — they are the only things that do.
Light through stone only: no sparkle, no rays, no haze, no glow spilling past the wall.
It tiles left to right: nothing else crosses the full width, no crack or stain longer than an eighth of
it, and no block different enough to be recognised twice in a row.
Even lighting left to right, no hotspot, no vignette. Edge to edge texture.
```

**Import:** `yarn import-tile art/masters/surfaces/wizard-wall-face.webp --tier=wizard --name=wall-face --slot=face --filter=smooth --key=none --headroom=0.14 --repeat=1`

`--repeat=1`: a face is shown a cell tall at the 8:1 it is painted at, so the courses keep the size they were painted.

### `wizard/threshold` — a green stone step with a gold line

**Attach:** `art/masters/surfaces/wizard-floor.webp` — the gods' NEW floor, as the style reference (paint `wizard/floor` first)

```
FRAME: a wide strip, exactly 5 times as wide as it is tall, filling the frame edge to edge. Do not re-compose it square.

Top-down dungeon game tile art for an ancient Egyptian tomb, New Kingdom period.
Rank: the tomb of the GODS — the richest of five, not of this world. Deep night-green stone, translucent
calcite lit from behind, a field of stars like the sky goddess Nut's, emerald with gold. The stars, the
ankh, the Eye of Horus, Ma'at's feather. Motes of light rising; nothing living.
The floor is dark, and every part of it is still readable — nothing sinks into black.
HAND-PAINTED digital texture art: matte, visible soft brush texture, grit and fine speckle in the
surface, forms modelled with soft shading. Realistic materials, painted rather than drawn.
NO OUTLINES ANYWHERE — no black contour around anything, no ink, no cel shading, no vector look, not
a comic, not a cartoon. An edge is a change of value, never a stroke.
Palette, strictly: floor #161c38 / #1d2547 / #11162d on a #0c1124 bed, joints #080b18, nebula #3b2f6e / #27506f,
walls #8fc4ab with #d6f5e6 tops and #2c5a4a in shade, emerald #1f9e6b with light #9ee6c3 and shade
#0d4a33, gold #e3c46a, green stone #3f6b5c.
Every colour comes from that list. Nothing lighter than #e6faf0, nothing darker than #0a1a15.
Deep and calm underfoot, the emerald and the gold bright against it.
No text, no letters, no watermark, no logo, no frame, no border, no vignette.
THE ATTACHED IMAGE IS A STYLE REFERENCE ONLY. Match its paint quality and its texture. Do NOT take its
colours or its subject from it — the palette above is the only source of colour.

A single polished green stone step seen from straight above, spanning the full width of a doorway, with no
background.
It is ONE band of stone across the whole width: a soft shadow along its far edge where it drops to the
floor beyond, its own polished top surface across the middle, a soft shadow along its near edge. No object
sits on it and nothing crosses it end to end except those two edges and one gold line.
The stone is a mid green #3f6b5c, smooth and faintly banded like malachite — one long block, a step
LIGHTER than the night-green floor either side of it, never darker.
Unworn, as if no foot has crossed it. One thin line of gold #e3c46a inlaid along its near edge, whole and
bright.
Even lighting left to right, no hotspot, no vignette.
```

**Import:** `yarn import-tile art/masters/surfaces/wizard-threshold.webp --tier=wizard --name=threshold --slot=sill --filter=smooth --key=none`

---

## Nobleman — none

The nobleman's existing props, repainted for the rank's new light orange floor. Each is its own thing
first: cedar is cedar, linen is linen, pottery is pottery, painted in red ochre, Egyptian blue and leaf
green. Copper is the rank's metal and comes back as a rim, a band or a hasp, gone verdigris, never as a
tint over the set ([visual-direction.md](../game-design/visual-direction.md)). `junior-plain.png` is cut
from its floor, `art/masters/surfaces/junior-floor.webp`, and every scaffold's shadow is rendered against it.

Each reuses the geometry its tile already ships with, so the scaffold lines are `art/rebuild.sh`'s with the
new floor. The imports carry no `--brightness` or `--saturation`: those are measured against the new floor
with `yarn tile-stats` once the return is in.

**Every body colour here is a hex, and every one is DARK.** The floor is light (L\* 72) and `--land` wants
the object's mean 25 L\* below it after the night: a body no lighter than L\* 38, with pale things (linen,
alabaster, cream) kept to small accents. Measured, a third of the sprite in pale linen fails however dark
the rest is, so a white-linen hanging is dyed, pale limestone is painted (red granite, black, blue) and
the statues are dark wood. Each scaffold's `--colour` is the entry's body hex: a repaint keeps the
scaffold's value, and `tierPalette.junior.prop`, #e0c193, is lighter than the floor.

A wall item (`--slot=wall`: niche, sconce, the stelae, the tally board) is not held to the floor rule.
`--land` measures and prints its step off the wall face, #b88050 at L\* 40 as drawn, and imports it: it
is judged by eye on the wall, because a wall item reads by its own internal contrast — a light frame round
a dark recess — not by its mean.

The last nine are the house's own kinds, new with its activities ([themed-rooms.md](../game-design/themed-rooms.md)
§ Junior): each has a primitive of its own in `renderProp.py` and a guarded block in `art/rebuild.sh`. The
banquet table and the bed are two cells across, so their frame is landscape three by two; the harp and the
potted tree stand a cell taller, so theirs is portrait two by five.

## Temple — twenty-six

The priest's existing props, repainted for the rank's pale alabaster floor. A clean temple: ebony, black
granite, dark cedar, lapis and blue faience, satin dyed deep blue, each its own thing in its own colours.
Silver is the rank's metal and comes back as a rim, a band, a nail head or an inlaid line, never as a tint
over the set ([visual-direction.md](../game-design/visual-direction.md)). `expert-plain.png` is cut from
its floor, `art/masters/surfaces/expert-floor.webp`, and every scaffold's shadow is rendered against it.

Each reuses the geometry its tile already ships with, so the scaffold lines are `art/rebuild.sh`'s with the
new floor, except the two patron shrines, which take `--contents=standing`: a god stands in the naos
rather than being painted over Bes. The imports carry no `--brightness` or `--saturation`: those are
measured against the new floor with `yarn tile-stats` once the return is in.

**Every body colour here is a hex, and every one is DARK.** The floor is the lightest of the five ranks
(L\* 69 after the night) and `--land` wants the object's mean 25 L\* below it: a body no lighter than
L\* 44, with pale things (alabaster, linen, bone, natron) kept to small accents. So the satin is dyed lapis,
the canopic jars are blue faience rather than alabaster, the papyrus sits in dyed cases, and the stone is
black or dark blue-grey granite. Each scaffold's `--colour` is the entry's body hex: a repaint keeps the
scaffold's value, and `tierPalette.expert.prop`, #a7b2be, is lighter than the floor.

**Render each scaffold before attaching it.** The previews in `~/tile-previews` were rendered at the old
grey; the handed-over render is the entry's own `scaffold` arguments through
`yarn render-prop --primitive=<prim> … --out=~/tile-previews/<name>-expert.png`, with `--context=1.04x0.74`
added for the pool alone.

A wall item (`--slot=wall`: niche, sconce, the wall shrines, the veil, the stela, the tally board) is not
held to the floor rule. `--land` measures and prints its step off the wall face, #6b7c8f at L\* 51, and
imports it: it is judged by eye on the wall, `art/masters/surfaces/expert-wall-face.webp`, because a wall
item reads by its own internal contrast — a dark frame round a lapis recess — not by its mean.

### `expert/niche` — an offering niche, ebony doors cord-sealed

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/niche-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, two units wide by one tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: an offering niche in a wall, SHUT. The frame around the opening is the SURROUND — jambs,
lintel and sill; filling the opening are two DOORS; the bar across them is a CORD, and the small lump
where it crosses the seam is a clay SEAL.

The surround is dark blue-grey granite, crisp and dressed, with a thin silver line inset round its inner
edge and a row of small sunk hieroglyphs filled with lapis along the lintel. The doors are EBONY, near
black, their grain just visible, each with two silver nail heads. The cord is pale undyed linen and the
seal is red-brown clay: the only pale and warm things on it, and they must read.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold niche --contents=sealed --shear=0.5 --width=448 --height=224 --colour=#33302c --sun=0
yarn import-tile art/masters/props/expert/niche.webp --tier=expert --name=niche --slot=wall \
  --filter=smooth --mask="$OBJ" --headroom=0.18
```

### `expert/sconce` — a silver lamp hung on chains from an ebony bracket

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/sconce-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, two units wide by one tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a sconce on a wall. The upright plate at the left is fixed to the WALL; the bar reaching right
is the ARM; the lines hanging from it are CHAINS; the small vessel they carry is the LAMP, and the nub
above it the FLAME.

The wall plate and the arm are EBONY, near black, the arm's end capped in silver. The chains are fine
dark silver links. The lamp is a small SILVER bowl, tarnished grey with a bright rim — the one place this
rank's metal is the object itself — and the flame a small warm orange tongue.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold sconce --contents=chain --shear=0.5 --width=448 --height=224 --colour=#33302c --sun=0 --margin=1.4
yarn import-tile art/masters/props/expert/sconce.webp --tier=expert --name=sconce --slot=wall \
  --filter=smooth --mask="$OBJ" --headroom=0.18
```

### `expert/wallShrine` — an ebony wall shrine, one leaf ajar

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/wallshrine-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, two units wide by one tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a small shrine cabinet set into a wall. The box is the CABINET; the two leaves on its front are
DOORS, one shut and one standing ajar; the dark gap between them shows the INSIDE.

The cabinet is EBONY, near black, its cavetto cornice edged with a thin silver band. The doors are ebony
panels with silver nail heads along their edges. Through the gap the inside is deep lapis blue, with a
small pale crescent moon just visible on the back wall.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold wallShrine --contents=ajar --shear=0.5 --width=448 --height=224 --colour=#2e2a26 --sun=0
yarn import-tile art/masters/props/expert/wallShrine.webp --tier=expert --name=wallShrine --slot=wall \
  --filter=smooth --mask="$OBJ" --headroom=0.18
```

### `expert/wallShrine-anubis` — an ebony wall shrine, Anubis inside

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/wallShrine-anubis-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, two units wide by one tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a small shrine cabinet set into a wall. The box is the CABINET; the two leaves on its front are
DOORS, one shut and one standing ajar; the gap between them shows the INSIDE.

The cabinet is EBONY, near black, its cavetto cornice edged with a thin silver band. The doors are ebony
panels with silver nail heads. Inside, against a back wall of warm ochre so he reads, sits ANUBIS as a
black jackal, ears up, a silver collar at his neck.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold wallShrine --contents=ajar --shear=0.5 --width=448 --height=224 --colour=#2e2a26 --sun=0
yarn import-tile art/masters/props/expert/wallShrine-anubis.webp --tier=expert --name=wallShrine-anubis --slot=wall \
  --filter=smooth --mask="$OBJ" --headroom=0.18
```

### `expert/veil` — a sheer satin veil on a silver rail, dyed lapis

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/veil-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, two units wide by one tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a curtain hung on a wall. The bar along the top is the RAIL, held by two BRACKETS; the cloth
falling from it is the VEIL, gathered at one side; the band across its foot is a weighted HEM.

The veil is fine SATIN dyed deep lapis blue, a smooth soft sheen in the folds and no pattern on the field.
The hem is a narrow band of the same blue embroidered with small silver stars. The rail and brackets are
ebony capped in silver.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold hanging --contents=rail --shear=0.5 --width=448 --height=224 --colour=#2b3366 --sun=0 \
  --alpha-cloth=0.6
yarn import-tile art/masters/props/expert/veil.webp --tier=expert --name=veil --slot=wall \
  --filter=smooth --mask="$OBJ" --headroom=0.18
```

### `expert/stela` — a black granite stela, sunk relief filled with lapis

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:** `~/tile-previews/expert-plain.png` — the material reference. A flat item has no scaffold.

```
A single flat object, painted in flat matte gouache, on pure magenta #FF00FF. Landscape, exactly two units wide by one tall. Do not re-compose it into a square. ONE OBJECT, AND IT FILLS THE FRAME, reaching the left and right edges. The magenta fills the frame around it to its edges: there is no wall, no floor and no surface behind the object. Seen straight on, flat, no perspective.

The object: a round-topped STELA, one flat slab of dark stone, filling the frame from edge to edge.

Polished BLACK GRANITE, crisp and clean. In the lunette at the top a CRESCENT MOON over a winged disc. Below
it the priest stands before Thoth's IBIS, cut in sunk relief, every cut filled with LAPIS BLUE, with a thin
silver line round the slab's edge. Columns of small hieroglyphs run down beneath, also lapis-filled. The
slab stays dark: the colour is in the cuts.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

**Import:** `yarn import-tile art/masters/props/expert/stela.webp --tier=expert --name=stela --slot=wall --filter=smooth --headroom=0.18`

### `expert/tallyBoard` — an ebony offering list, signs inlaid

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:** `~/tile-previews/expert-plain.png` — the material reference. A flat item has no scaffold.

```
A single flat object, painted in flat matte gouache, on pure magenta #FF00FF. Landscape, exactly two units wide by one tall. Do not re-compose it into a square. ONE OBJECT, AND IT FILLS THE FRAME, reaching the left and right edges. The magenta fills the frame around it to its edges: there is no wall, no floor and no surface behind the object. Seen straight on, flat, no perspective.

The object: a temple OFFERING LIST, a flat board of EBONY, near black, in a narrow silver frame.

Inlaid across it, a row of small HIEROGLYPHS — a loaf, a jar, a bird, a lotus — in pale bone, and under
each a column of TALLY STROKES in lapis blue, counting. No modern writing, no letters, no numbers. A silver
hanging ring at the top.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

**Import:** `yarn import-tile art/masters/props/expert/tallyBoard.webp --tier=expert --name=tallyBoard --slot=wall --filter=smooth --headroom=0.18`

### `expert/hanging` — a sheer lapis satin curtain between ebony posts

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/hanging-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a free-standing curtain. The two uprights are POSTS; the bar between them is the RAIL; the
cloth hanging from it is the CURTAIN, gathered; the band across its foot is a weighted HEM.

The curtain is fine SATIN dyed deep lapis blue, a smooth soft sheen in the folds and no pattern on the
field. The hem is a narrow band of the same blue embroidered with small silver stars. The posts and rail
are EBONY, near black, with silver caps.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold hanging --contents=veil --spin=42 --colour=#2b3366 --alpha-cloth=0.6 --floor=#bdc7cf
yarn import-tile art/masters/props/expert/hanging.webp --tier=expert --name=hanging --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `expert/offeringTable` — a black granite altar with a libation spout

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/offeringTable-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: an ALTAR. The block is the altar itself; the moulding round its top is a CORNICE; the shallow
groove cut in its top is a libation CHANNEL, and the short nose at its front edge is the SPOUT it runs out
of; the low shapes on top are OFFERINGS.

The altar is BLACK GRANITE, dressed and crisp, a column of lapis-filled hieroglyphs down its front. A thin
silver line edges the cornice. The channel is wet and dark. The offerings are a round loaf, a small silver
dish and a lotus bud in blue and green.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold market --contents=altar --spin=-11 --colour=#2f3236 --floor=#bdc7cf
yarn import-tile art/masters/props/expert/offeringTable.webp --tier=expert --name=offeringTable --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `expert/jarRack` — four canopic jars of blue faience in an ebony rack

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/jarRack-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a rack of CANOPIC JARS. The frame is the RACK; the four vessels standing in it are the JARS,
and each one's lid is a STOPPER carved as a head — a human head, a baboon, a jackal and a falcon, told
apart by the four stopper profiles in the reference.

The jars are deep BLUE FAIENCE, glazed matte, each with a column of small black hieroglyphs. The stoppers
are the same blue with the faces picked out in black. The rack is EBONY, near black, with silver bands
round the jars' necks.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold jarrack --contents=canopic --spin=16 --colour=#2c3f5e --floor=#bdc7cf
yarn import-tile art/masters/props/expert/jarRack.webp --tier=expert --name=jarRack --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `expert/mat` — a woven palm-fibre mat, indigo and black

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

Its scaffold is one plain quad, and a quad on magenta is a rectangle a generator straightens and grows to fill the frame. If the return comes back square or filling the frame, paint it square and project it onto the scaffold by hand, as the last one was.

**Attach:**

1. `~/tile-previews/mat-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a MAT lying flat on the floor.

Woven PALM FIBRE dyed deep indigo, the weave a coarse even checker of indigo and black in crisp rows, about
eight bands across and no finer. A plain black border runs round its edge, edged with a single thin silver
thread.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold mat --spin=12 --shadow=0.5 --colour=#3b3a4a --floor=#bdc7cf
yarn import-tile art/masters/props/expert/mat.webp --tier=expert --name=mat --slot=prop \
  --filter=smooth --key=none --mask="$OBJ" --seat="$SHADOW"
```

### `expert/lamp` — an ebony lamp stand, a silver lamp on top

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/lamp-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a LAMP STAND. The tall shaft is the STAND, on a spread FOOT; the dish at its top is the LAMP;
the nub on the dish is the FLAME.

The stand is EBONY, near black, fluted, with two thin SILVER collars round the shaft. The lamp is a wide
SILVER dish, tarnished grey with a bright rim — the one place this rank's metal is the object itself —
and the flame a small warm orange tongue.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold lamp --contents=stand --spin=11 --colour=#2e2a26 --floor=#bdc7cf
yarn import-tile art/masters/props/expert/lamp.webp --tier=expert --name=lamp --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `expert/basin` — a sacred pool, black granite coping, still water

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**TAKES `--context`.** A hole cannot be a product shot. The handed-over render alone is made with `--context=1.04x0.74`, which lays the rank's floor round the pool with the hole cut in it; the mask below is rendered without it. **No `--seat`:** the coping is bedded flush with the paving, so nothing stands above the floor to cast.

**Attach:**

1. `~/tile-previews/basin-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A single object painted in flat matte gouache, seen from above and slightly in front, in the same raked view as the reference. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself. No perspective and no vanishing point: verticals stay vertical, horizontals stay horizontal.

The scene: a POOL cut down into a stone floor. The whole frame is that floor, and the pool is a hole in
it. You are painting a floor with a pool in it, not an object standing on a surface.

The pale field filling the frame is the PAVING. The dark rectangle sunk into it is the pool. The low
border running all the way round it is a COPING, bedded flush with the paving on all four sides, and the
length of it nearest you passes IN FRONT of the pool. The four ledges at the left, the lowest of them below
the surface, are STEPS walking down into it.

The water is STILL, deep and dark blue-black, clear and calm, with nothing floating on it and nothing
reflected in it. The coping is BLACK GRANITE in one unbroken course, a thin silver line inlaid along its
inner edge. The paving is the pale alabaster of the reference, its joints kept where the reference draws
them. Nothing here is a tank, a tub, a trough or a basin, and NOTHING STANDS ABOVE THE PAVING — not even the
coping, which is bedded level with it.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold basin --contents=pool --colour=#34383e --floor=#bdc7cf
yarn import-tile art/masters/props/expert/basin.webp --tier=expert --name=basin --slot=prop \
  --filter=smooth --mask="$OBJ"
```

### `expert/brazier` — a blackened bronze censer hung from its stand

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/brazier-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a CENSER on its stand. The upright is the STAND; the bar reaching out from it is the ARM; the
lines hanging from the arm are CHAINS; the bowl they carry is the CENSER, and the glow in it is the EMBER.

The stand and arm are BLACKENED BRONZE, near black with a faint green-black patina. The chains are fine
dark silver links. The censer is the same dark bronze with a silver rim, a lid pierced with small holes,
and inside it a small warm orange ember. One thin pale thread of incense smoke rises from it.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold brazier --contents=censer --spin=22 --colour=#2d302e --floor=#bdc7cf
yarn import-tile art/masters/props/expert/brazier.webp --tier=expert --name=brazier --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `expert/pillar` — a papyrus-bundle column of dark granite

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/pillar-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a PAPYRUS-BUNDLE COLUMN. The shaft is a bundle of RIBS, each a separate stem with a scalloped
edge; the closed bud at the top is the CAPITAL; the block under it is the BASE.

The shaft is dark blue-grey GRANITE, dressed and crisp, each rib its own rib. Three thin SILVER bands bind
the bundle below the capital. The capital is painted: the bud in lapis blue and leaf green, its sepals
outlined in black. The base is plain black granite.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold palm --contents=papyrus --spin=6 --colour=#4a5160 --floor=#bdc7cf
yarn import-tile art/masters/props/expert/pillar.webp --tier=expert --name=pillar --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `expert/shrine` — a shut naos, cedar doors corded and sealed

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/shrine-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a NAOS, a god's shrine with its doors shut. The box is the SHRINE, on a low PLINTH, under a
CAVETTO cornice; the two leaves filling its front are the DOORS, with a dark seam between them; the line
across them is a CORD, and the lump where it crosses the seam is a clay SEAL.

The shrine is EBONY, near black, the cornice edged with a silver band and its top face a step lighter.
The doors are dark red CEDAR, smooth, with silver nail heads down their edges. The cord is undyed linen and
the seal red-brown clay.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold shrine --contents=sealed --spin=-19 --colour=#2e2a26 --floor=#bdc7cf
yarn import-tile art/masters/props/expert/shrine.webp --tier=expert --name=shrine --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `expert/shrine-anubis` — an open naos, Anubis standing inside

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/shrine-anubis-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: an open NAOS, a god's shrine. The box is the SHRINE, on a low PLINTH; the opening is its
INSIDE; the figure standing in it is ANUBIS.

The shrine is EBONY, near black, the coping edged with a silver band. The inside is deep lapis blue with
small silver stars on its back wall. Anubis stands upright, jackal-headed, BLACK, ears up, in a white kilt
with a silver collar, a was-sceptre in his hand.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold shrine --contents=standing --spin=-19 --colour=#2e2a26 --floor=#bdc7cf
yarn import-tile art/masters/props/expert/shrine-anubis.webp --tier=expert --name=shrine-anubis --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `expert/shrine-thoth` — an open naos, Thoth standing inside

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/shrine-thoth-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: an open NAOS, a god's shrine. The box is the SHRINE, on a low PLINTH; the opening is its
INSIDE; the figure standing in it is THOTH.

The shrine is EBONY, near black, the coping edged with a silver band. The inside is deep lapis blue with a
small silver crescent moon on its back wall. Thoth stands upright with the head of an IBIS: a white head
and a long black curved bill, a lapis wig, a white kilt and a silver collar.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold shrine --contents=standing --spin=-19 --colour=#2e2a26 --floor=#bdc7cf
yarn import-tile art/masters/props/expert/shrine-thoth.webp --tier=expert --name=shrine-thoth --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `expert/statue` — a couchant lion of dark granite

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/statue-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a recumbent LION, a temple guardian, cut from one block of dark grey-green granite. The marked
upper part is the FIGURE, lying along its plinth with its head raised at the left; the block under it is
the PLINTH.

IT IS A CARVED OBJECT AND NOT AN ANIMAL. Block-carved: flat planes, hard arrises, the figure never leaves
its block, nothing undercut. No fur, no muscle, no expression — a mane is a flat ruff of carved planes.

The figure and the plinth are the same dark granite, unpainted. A thin silver band runs round the plinth's
top edge, and a line of lapis-filled hieroglyphs along its front.

THE REFERENCE IS A ROUGHED-OUT BLOCK, deliberately left fat. CHANGE, freely, and ONLY this: the contour
of the figure, and only by CUTTING. CARVE INWARD ONLY — nothing may end up further left, right, higher or
lower than the rough shape reaches.

EVERYTHING ELSE IS FIXED:

1. THE FRAME. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square.
2. THE PERSPECTIVE, THE PROJECTION, THE ANGLE AND THE ROTATION ARE THE REFERENCE'S. Take all four from the reference image exactly and do not reason about them. It is not a photograph and not an isometric view.
3. IT LIES along its plinth, head raised at the LEFT end, tail at the right.
4. THE PLINTH IS EXACTLY AS THE REFERENCE DRAWS IT — its angle, its rotation, how much of its top shows. Do not swing it round, do not flatten it.
5. THE PLACEMENT AND THE SIZE. Every part stays where the reference puts it, and the whole object stays as tall and as wide in the frame as it already is. The figure is the marked upper part; the base is the lower part. Do not shrink the figure onto a taller base.

You are re-carving a shape, not re-staging a photograph.

ANYTHING DRAWN OUTSIDE THE ROUGH SHAPE IS CUT OFF. Nothing is added below the plinth — no ground, no shadow, no floor.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold statue --contents=couchant --spin=-8 --colour=#3e4744 --floor=#bdc7cf
yarn import-tile art/masters/props/expert/statue.webp --tier=expert --name=statue --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `expert/statue-anubis` — Anubis couchant in black stone, silver collar

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/statue-anubis-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: ANUBIS as a couchant jackal, cut from one block of black stone. The marked upper part is the
FIGURE, lying along its plinth with its head carried up at the left; the block under it is the PLINTH.

IT IS A CARVED OBJECT AND NOT AN ANIMAL. Block-carved: flat planes, hard arrises, the figure never leaves
its block, nothing undercut. No fur, no muscle — two tall ears and a long muzzle are what he is.

The jackal is BLACK, matte, with a silver collar and a lapis band at his ears. The plinth is a dark
granite chest, its front cut with a row of lapis-filled hieroglyphs and edged with a thin silver line.

THE REFERENCE IS A ROUGHED-OUT BLOCK, deliberately left fat. CHANGE, freely, and ONLY this: the contour
of the figure, and only by CUTTING. CARVE INWARD ONLY — nothing may end up further left, right, higher or
lower than the rough shape reaches.

EVERYTHING ELSE IS FIXED:

1. THE FRAME. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square.
2. THE PERSPECTIVE, THE PROJECTION, THE ANGLE AND THE ROTATION ARE THE REFERENCE'S. Take all four from the reference image exactly and do not reason about them. It is not a photograph and not an isometric view.
3. IT LIES along its plinth, head raised at the LEFT end, tail at the right.
4. THE PLINTH IS EXACTLY AS THE REFERENCE DRAWS IT — its angle, its rotation, how much of its top shows. Do not swing it round, do not flatten it.
5. THE PLACEMENT AND THE SIZE. Every part stays where the reference puts it, and the whole object stays as tall and as wide in the frame as it already is. The figure is the marked upper part; the base is the lower part. Do not shrink the figure onto a taller base.

You are re-carving a shape, not re-staging a photograph.

ANYTHING DRAWN OUTSIDE THE ROUGH SHAPE IS CUT OFF. Nothing is added below the plinth — no ground, no shadow, no floor.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold statue --contents=couchant --spin=-22 --colour=#2a2c30 --floor=#bdc7cf
yarn import-tile art/masters/props/expert/statue-anubis.webp --tier=expert --name=statue-anubis --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `expert/sarcophagus` — an ebony anthropoid coffin, silver bands

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/sarcophagus-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: an upright ANTHROPOID COFFIN, a wrapped figure carved in wood. The upper marked part is the
COFFIN; the block under it is its BASE.

It is a COFFIN AND NOT A BOX: carve the outline of a wrapped body — a rounded head, shoulders, a body
tapering to the feet — out of the rough block. No anatomy beyond that outline.

The coffin is EBONY, near black, its face a calm flat mask, a striped lapis-and-black wig, a broad collar of
lapis and silver bands, and one column of silver-inlaid hieroglyphs down the front. The base is dark
granite.

THE REFERENCE IS A ROUGHED-OUT BLOCK, deliberately left fat. CHANGE, freely, and ONLY this: the contour
of the figure, and only by CUTTING. CARVE INWARD ONLY — nothing may end up further left, right, higher or
lower than the rough shape reaches.

EVERYTHING ELSE IS FIXED:

1. THE FRAME. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square.
2. THE PERSPECTIVE, THE PROJECTION, THE ANGLE AND THE ROTATION ARE THE REFERENCE'S. Take all four from the reference image exactly and do not reason about them. It is not a photograph and not an isometric view.
3. IT STANDS upright, facing the viewer.
4. THE PLINTH IS EXACTLY AS THE REFERENCE DRAWS IT — its angle, its rotation, how much of its top shows. Do not swing it round, do not flatten it.
5. THE PLACEMENT AND THE SIZE. Every part stays where the reference puts it, and the whole object stays as tall and as wide in the frame as it already is. The figure is the marked upper part; the base is the lower part. Do not shrink the figure onto a taller base.

You are re-carving a shape, not re-staging a photograph.

ANYTHING DRAWN OUTSIDE THE ROUGH SHAPE IS CUT OFF. Nothing is added below the plinth — no ground, no shadow, no floor.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold statue --contents=mummiform --spin=-6 --colour=#3a3f46 --colour-figure=#2e2a26 --floor=#bdc7cf
yarn import-tile art/masters/props/expert/sarcophagus.webp --tier=expert --name=sarcophagus --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `expert/shelf` — an ebony scroll rack, rolls in dyed leather cases

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/shelf-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a scroll rack. The open frame is the CARCASS; the rolls lying along its shelves are PAPYRUS
ROLLS, each showing its cut end toward you.

The carcass is EBONY, near black, its uprights capped in silver. Each roll is sheathed in a LEATHER CASE
dyed deep red or indigo, tied with a dark cord, and only the round cut end of the papyrus shows pale. Keep
the rolls lying along the shelves; they must not stand on end.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold shelf --contents=papyrus --spin=-14 --colour=#3a2f2a --floor=#bdc7cf
yarn import-tile art/masters/props/expert/shelf.webp --tier=expert --name=shelf --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `expert/chestProp` — a dark cedar relic box, corded and sealed

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/chestProp-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a RELIC BOX. The box is the CHEST; its top is the LID; the line round it is a CORD, and the
lump where it is knotted is a clay SEAL.

The chest is dark red CEDAR, oiled and smooth, its grain running along each board, with silver corner
caps and silver nail heads. The lid carries a small inlaid lapis crescent moon. The cord is undyed linen
and the seal red-brown clay, unbroken.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold sealedChest --spin=-24 --colour=#4a2e24 --floor=#bdc7cf
yarn import-tile art/masters/props/expert/chestProp.webp --tier=expert --name=chestProp --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `expert/pit` — a robbed-out shaft, rope over the lip

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/pit-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a SHAFT cut down into the floor. The dark opening is the SHAFT; the frame round its mouth is
the LIP; the beam across it is a timber BAULK; the line hanging over the lip is a ROPE, and the heap
beside it is SPOIL.

The lip is dark blue-grey granite, crisp at its edges. The shaft is near black, going down. The baulk is
dark weathered cedar. The rope is pale hemp and crosses the lip clearly. The spoil is broken dark granite
and grit.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold pit --colour=#3a3f46 --floor=#bdc7cf
yarn import-tile art/masters/props/expert/pit.webp --tier=expert --name=pit --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `expert/rubblePile` — a fallen door plug of dark granite blocks

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/rubblePile-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a heap of fallen BLOCKS, a collapsed door plug.

Dressed blocks of dark blue-grey GRANITE, broken, their faces still flat and their broken edges rough,
one or two still showing a lapis-filled hieroglyph. Grit and white natron crust in small patches between
them. The arrangement of the pieces does not matter — paint the material.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold rubblePile --colour=#3a3f46 --floor=#bdc7cf
yarn import-tile art/masters/props/expert/rubblePile.webp --tier=expert --name=rubblePile --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `expert/rubbleSpill` — a spill of broken wall stone and lapis flakes

**Re-roll:** painted for a darker floor. Repainted dark against the pale alabaster floor, in its own material's colours; silver only as a trim.

**Attach:**

1. `~/tile-previews/rubbleSpill-expert.png` — the scaffold
2. `~/tile-previews/expert-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a SPILL of broken stone lying flat on the floor.

Fragments of the temple's blue-grey wall stone, a step darker than the wall, with flakes of lapis-filled
relief among them and fine dark grit between the pieces. The arrangement of the pieces does not matter —
paint the material.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Priest's temple: ebony, black granite, dark cedar, lapis and blue faience, dyed satin, each in its OWN colours and every body DARK, so it reads at a glance on a pale alabaster floor. Silver is an accent only — a rim, a band, nail heads, a thin inlaid line — never a tint over the whole object.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold rubblePile --contents=spill --colour=#4a5563 --floor=#bdc7cf
yarn import-tile art/masters/props/expert/rubbleSpill.webp --tier=expert --name=rubbleSpill --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

## Priest — fifteen

His CHAMBER props, and none of them existed as a model until now: his rank had nothing but the veil and
the hanging. Some are new `--contents` variants and some are geometry another rank already proved, which
is the difference between them worth knowing — a variant's silhouette is his, a reused one's is not, and
the prompt is all that makes the reused ones his rank's. His `tallyBoard` is here too, and it is the only
FLAT thing in the section: no mesh, no mask, straight to the generator.

### `master/statue` — a gilded Osiris colossus

**Attach:**

1. `~/tile-previews/statue-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF.

The object: a colossal statue of OSIRIS, cut from one block of black granite. The tapering block on his
head is his ATEF CROWN, a tall conical cap. The block across his hips is a KILT. He holds a CROOK and a
FLAIL crossed over his chest — draw them as two short staffs, and they must not stand out past the edges
of his own shoulders.

IT IS A CARVED OBJECT AND NOT A PERSON, and this matters more than any other line here. Egyptian statuary
is BLOCK-CARVED: flat planes, hard arrises, and the figure never leaves the block it was cut from. His
upper arms stay joined to his sides, the crook and flail stay flat against his chest, the stone between
his advanced leg and the block behind it is never cut through, and there is no daylight anywhere between
a limb and the stone behind it. Nothing is undercut and nothing projects past the front edge of the
plinth.

NO ANATOMY IS MODELLED: no muscle bellies, no nipples, no navel, no tendons, no separated toes, and not
one highlight on a shoulder or a knee — a highlight there means a body is being painted, so paint the flat
plane instead. He has no expression, no gesture and no lifelike proportions. This is a cult object with a
fixed face, not a character and not an illustration of a man.

The stone is one material throughout, the figure and the plinth alike. Gilding is a flat colour laid over
that stone, not a skin the figure wears.

THE REFERENCE IS A ROUGHED-OUT BLOCK. It is stone cut to the pose and deliberately left fat, and your job
is to take the last of the waste off it.

CHANGE, freely, and ONLY this: the contour of the figure himself, and only by CUTTING. A shoulder gets its
slope, a calf its front arris, a jaw its plane. These are chisel cuts on a block, not modelling in clay —
every mass stays square-shouldered and stays recognisably the mass it already is.

CARVE INWARD ONLY. Every cut goes INSIDE the rough shape you were given — take stone away, never add it
outside the block's outline. Nothing may end up further left, right, higher or lower than the rough shape
reaches.

EVERYTHING ELSE IS FIXED, and these five are not negotiable:

1. THE FRAME. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square.
2. THE PERSPECTIVE, THE PROJECTION, THE ANGLE AND THE ROTATION ARE THE REFERENCE'S. Take all four from the reference image exactly and do not reason about them: whatever it does with verticals, with top faces, with depth and with which way the object is turned, do the same. It is not a photograph and not an isometric view, and it is not for you to correct into either. This is the ONE thing about the picture you are given rather than asked for.
3. HE STANDS, facing the viewer, one leg advanced. Both legs stay separate — do not merge them into a column or a mummy wrap.
4. THE PLINTH IS EXACTLY AS THE REFERENCE DRAWS IT — its angle, its rotation, how much of its top shows, how its edges run. Do not swing it round, do not flatten it, do not straighten it.
5. THE PLACEMENT AND THE SIZE. Every part stays where the reference puts it, and the whole object stays as tall and as wide in the frame as it already is.

GILDED: gold leaf over black granite, a flat warm ochre-yellow, worn through to the dark stone on the
shins, the forearms and the crown's front edge — every surface a hand reaches. His face and hands are left
BARE GRANITE, polished near-black, which is how Osiris is finished and the one contrast that carries him.
The crown is gilded with a band of blue-green faience at its base. The plinth is black granite with a
gilded cartouche band along its front.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

You are re-carving a shape, not re-staging a photograph. If the plinth ends up pointing away from the viewer, the projection is wrong however good the figure is.

ANYTHING DRAWN OUTSIDE THE ROUGH SHAPE IS CUT OFF, fingers and toes included, and a clipped limb reads as an amputation. Nothing is added below the plinth either — no ground, no shadow, no floor.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold statue --contents=standing --spin=-12 --colour=#d9a93f --colour-figure=#8a7434 --floor=#57534b
yarn import-tile art/masters/props/master/statue.webp --tier=master --name=statue --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/sarcophagus` — gold-inlaid stone, cartouche band

Upright, for the reason `junior/sarcophagus` records. The brief asks for the LID AJAR at this rank and
that is PAINT here, not geometry: a lid slid back is two pixels at slot size, so it is a dark seam down
one side rather than a displaced mass. If it ever needs to be real, `prim_statue` takes `--open`.

**Attach:**

1. `~/tile-previews/sarcophagus-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF.

Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. No perspective and no vanishing point: verticals stay vertical, horizontals stay horizontal.

The object: a STONE SARCOPHAGUS, standing upright against its own plinth, seen from the front. It is
body-shaped — narrow at the head, widest at the shoulders, tapering to the feet. The raised panel at the
top is the FACE. The two bars across the chest are the ARMS, crossed. The slab it stands on is the PLINTH.

It stands. Do not lay it down.

Polished black granite, close-grained, INLAID with gold: a broad CARTOUCHE BAND across the chest under the
arms, its oval frames filled with hieroglyphs in gold and blue-green faience, and narrow gold strips down
the length of the case dividing it into panels. The face is carved granite left bare and polished, its
eyes inlaid with alabaster and dark lapis. The crossed arms hold a gold crook and flail in low relief.

THE LID IS AJAR: draw a dark seam running down the case a little off centre, where the lid has been slid
back and no longer meets the shell, with a hairline of shadow inside it. The lid is not lifted off and
nothing of the inside shows but that dark line.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

THE REFERENCE IS A ROUGHED-OUT BLOCK, NOT A FINISHED COFFIN. It is timber cut to the shape and left
square, and your job is to take the last of the waste off it.

CHANGE, freely, and ONLY this: the OUTLINE of the coffin itself. An anthropoid coffin is narrow at the
head, widest at the shoulders and tapers to the feet, and every edge of it is a curve — cut all of that.
The head is a rounded mass and not a cube, the shoulders slope, the arms are rounded limbs lying on the
chest. If a face is drawn on a square plaque and the arms are drawn as rectangular bars, the block has
been painted rather than carved.

CARVE INWARD ONLY. Every curve you cut goes INSIDE the rough shape you were given — take timber away,
never add it outside the block's outline. Nothing may end up further left, right, higher or lower than
the rough shape reaches.

EVERYTHING ELSE IS FIXED, and these five are not negotiable:

1. THE FRAME. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square.
2. THE PERSPECTIVE, THE PROJECTION, THE ANGLE AND THE ROTATION ARE THE REFERENCE'S. Take all four from the reference image exactly and do not reason about them: whatever it does with verticals, with top faces, with depth and with which way the object is turned, do the same. It is not a photograph and not an isometric view, and it is not for you to correct into either.
3. IT STANDS UPRIGHT, propped against its own plinth, facing the viewer. It does not lie down and it does not lean away.
4. THE PLINTH IS EXACTLY AS THE REFERENCE DRAWS IT — its angle, its rotation, how much of its top shows, how its edges run. It is a SLAB the coffin stands on and not a flat panel behind it: do not swing it round, do not flatten it, do not straighten it, and do not lose the top face it shows you.
5. THE PLACEMENT AND THE SIZE. Every part stays where the reference puts it, and the whole object stays as tall and as wide in the frame as it already is.

You are re-carving a shape, not re-staging a photograph.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold statue --contents=mummiform --spin=14 --colour=#d9a93f --colour-figure=#8a7434 --floor=#57534b
yarn import-tile art/masters/props/master/sarcophagus.webp --tier=master --name=sarcophagus --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/niche` — an offering niche, gilded surround

**Attach:**

1. `~/tile-previews/niche-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a recess cut into a wall, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, two units wide by one tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: an offering niche with food set in it. The frame around the opening is the SURROUND — jambs,
lintel and sill; inside, the shallow oval dish is a PLATTER, the three domed shapes on it are LOAVES of
bread, and the tall stoppered vessel standing in a ring at the right is a WINE JAR.

The surround is GILDED: gold leaf laid over the dressed stone, a flat warm ochre-yellow, worn through to
the grey granite beneath along the sill's front edge and at the lintel's corners. The recess behind is in
shade. The platter and jar are pale alabaster; the loaves are baked ochre-brown and floury.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold niche --contents=offering --shear=0.5 --width=448 --height=224 --sun=0
yarn import-tile art/masters/props/master/niche.webp --tier=master --name=niche --slot=wall \
  --filter=smooth --mask="$OBJ" --headroom=0.18
```

### `master/sconce` — a bronze mirror sconce

**Attach:**

1. `~/tile-previews/sconce-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, two units wide by one tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a mirror sconce on a wall. The upright plate at the left is fixed to the WALL; the bar reaching
right is the ARM; the diagonal below it is a BRACE; the large disc standing upright at the arm's end is a
polished bronze MIRROR; the small vessel in front of the disc is the LAMP, and the nub above it the FLAME.

The bracket is dark bronze with a green-black patina. The mirror disc is a warmer, paler bronze, rubbed
bright in the middle and tarnished round its rim — it is a matte metal disc, not a reflective surface, and
nothing is reflected in it. The lamp is alabaster, sooted at its lip; the flame is a small ochre-orange
tongue.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold sconce --contents=mirror --shear=0.5 --width=448 --height=224 --sun=0 --margin=1.4
yarn import-tile art/masters/props/master/sconce.webp --tier=master --name=sconce --slot=wall \
  --filter=smooth --mask="$OBJ" --headroom=0.18
```

### `master/mask` — a gilded funerary mask

**Attach:**

1. `~/tile-previews/mask-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, two units wide by one tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a gilded funerary mask hanging on a wall. The rounded mass behind and above is the NEMES
HEADDRESS; the oval in front of it is the FACE; the two bars flanking the face are the headdress's LAPPETS
hanging down at the sides; the small block below the chin is the false BEARD; the wide band at the bottom
is the broad COLLAR the mask sits in.

The face is gold leaf — a flat warm ochre-yellow, evenly laid, with the brows and eye rims inlaid in dark
blue lapis. The lappets and the headdress are STRIPED: alternating bands of gold and deep lapis blue
running down them, the stripes narrow and even. The collar is banded faience in blue-green, dark blue and
gold. The beard is dark blue lapis.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine anywhere on it.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold mask --shear=0.5 --width=448 --height=224 --sun=0 --margin=1.2 --colour=#d9a93f
yarn import-tile art/masters/props/master/mask.webp --tier=master --name=mask --slot=wall \
  --filter=smooth --mask="$OBJ" --headroom=0.18
```

### `master/hanging` — a gold-shot curtain with a weighted hem

**Attach:**

1. `~/tile-previews/hanging-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a heavy curtain on a pole between two posts, standing at an angle on the floor. The wide sheet
in deep vertical folds is the CURTAIN; the bar across the top is the POLE; the uprights are POSTS; the
blocks over the pole are TIES; the scalloped lower edge is the HEM, and the four small beads hanging below
it are WEIGHTS sewn into it.

Fine linen shot through with gold thread: a pale warm ground with narrow gold lines woven down it, catching
nowhere and lying flat. The folds are deep and the shadow between them warm brown. The weights are gilded
lead beads, a flat ochre-yellow. The pole and posts are black granite.

Gold here is a flat colour, not a metal: no highlights, no shine, no sparkle.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold hanging --contents=gold --spin=33 --colour=#d9a93f --floor=#57534b
yarn import-tile art/masters/props/master/hanging.webp --tier=master --name=hanging --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/lamp` — a gilded lamp tree

**Attach:**

1. `~/tile-previews/lamp-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a LAMP TREE with three lights. The flared cone on the floor is its FOOT, the upright above it
the STEM, and the horizontal bar across the stem the ARM. At each end of the arm and at the top of the
stem is a shallow SAUCER; over each saucer is a domed SHADE; between saucer and shade is a small nub of
FLAME. The centre light stands higher than the two on the arm.

Count them: there are three lights.

Gilded bronze — gold leaf over the metal, a flat warm ochre-yellow, worn through to dark green-black
patina along the arm's upper edge and round the foot's rim. Each saucer is sooted black where its wick
sits. The shades are pale alabaster, faintly banded, and slightly warmer where the flame is behind them.
The flames are small ochre-orange tongues, matte, with no glow around them and no light thrown on the
metal.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold lamp --contents=tree --spin=9 --colour=#d9a93f --floor=#57534b
yarn import-tile art/masters/props/master/lamp.webp --tier=master --name=lamp --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/pillar` — a gilded column with a cartouche band

**Attach:**

1. `~/tile-previews/pillar-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a dressed COLUMN, running from the floor up out of the top of the picture, tapering very
slightly as it rises. The three collars round it are BANDS. The middle band is the widest and is the
CARTOUCHE BAND.

Black granite, close-grained and faintly flecked, dressed smooth. The bands are GILDED — gold leaf over
the stone, a flat warm ochre-yellow, worn through to the granite along their lower edges. The cartouche
band carries a row of oval CARTOUCHES with hieroglyphs inside them, cut into the gold and filled with
blue-green FAIENCE. The shaft between the bands is plain polished stone: no relief, no writing.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold palm --contents=banded --spin=-7 --colour=#d9a93f --floor=#57534b
yarn import-tile art/masters/props/master/pillar.webp --tier=master --name=pillar --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/chestProp` — a gilded chest with a cavetto lid

**This is the TREASURE NODE's art, not a room's furniture.** No pool authors a chest any more — a
chest that opens and a chest that is furniture cannot be the same picture — so `yarn art-census` counts
zero rooms for it and every treasure room in the rank draws it beside its marker.

**Attach:**

1. `~/tile-previews/chestProp-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a CHEST on four short feet. The band round its top is where the LID meets the body. Above that
the three slabs stepping out one over the other are a CAVETTO CORNICE forming the lid. The sunken
rectangle on the front face is an INLAID PANEL.

Gilded throughout — gold leaf over wood, a flat warm ochre-yellow — worn through to dark timber along the
cornice's steps, on the front lip and at the corners of the feet, which is where a chest is handled. The
lid band is a darker gold. The inlaid panel is set with a CARTOUCHE in blue-green faience and dark blue
lapis, its hieroglyphs picked out in the surrounding gold.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine. There is no cord and no
seal on this chest.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold sealedChest --contents=cavetto --spin=25 --colour=#d9a93f --floor=#57534b
yarn import-tile art/masters/props/master/chestProp.webp --tier=master --name=chestProp --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/jarRack` — gold vessels and alabaster ointment jars

**Attach:**

1. `~/tile-previews/jarRack-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a treasury rack holding FOUR VESSELS, and no two are the same shape. The two uprights and two
rails are the RACK. From the left: a squat lidded JAR with a small knob on its lid; a tall footed VASE — a
round belly on a stem standing on its own foot, with a long neck; then two short wide-shouldered OINTMENT
JARS with flat lids.

The squat jar and the footed vase are GILDED — gold leaf, a flat warm ochre-yellow, worn through to dark
metal on the vase's foot rim and along the jar's lid joint. The squat jar's lid joint is sealed with a
band of grey clay stamped with a mark.

The two ointment jars are pale creamy ALABASTER, faintly banded, translucent-looking at their thin rims,
dulled with dust. They must read as stone and not as gold — that difference is the point of the group.

The rack is black granite.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold jarrack --contents=vessels --spin=-16 --colour=#d9a93f --floor=#57534b
yarn import-tile art/masters/props/master/jarRack.webp --tier=master --name=jarRack --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/shrine` — a gilded shrine, Anubis couchant on the lid

**Attach:**

1. `~/tile-previews/shrine-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a SHRINE with a figure lying on its roof. The box standing on a plinth is the shrine; the slab
stepping out over it is a CAVETTO CORNICE; the dark opening in its front is the shrine's inside, in deep
shade. Lying along the top is ANUBIS as a recumbent JACKAL — the long low mass is his body, the upright
block at the left his chest, the shape above it his head with its MUZZLE reaching left and two pointed
EARS standing up, and the short mass hanging over the right end is his TAIL.

The jackal is the subject: he is lying down, alert, head up, facing left along the roof.

The shrine is gilded — gold leaf over wood, a flat warm ochre-yellow — worn through to dark timber on the
cornice's step and along the plinth's front edge. The jackal is BLACK: not dark gold but black resin over
wood, matte and slightly dusty, the way Anubis is always finished, with a thin gold collar at his neck and
gold lining his ears' insides. His eyes are two small marks of gold and dark blue lapis.

The opening is a HOLE and must stay black — paint darkness in it, never a wall, a floor or a back panel.
No pink and no purple anywhere in it.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold shrine --contents=couchant --spin=18 --colour=#d9a93f --floor=#57534b
yarn import-tile art/masters/props/master/shrine.webp --tier=master --name=shrine --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/offeringTable` — tribute laid in state

The geometry is the NOBLEMAN's laid table, unchanged, and so are the three below. What makes these his is
the prompt alone — a variant was only modelled where the brief asks for a different object, and a table
laid with better things is still a laid table.

**Attach:**

1. `~/tile-previews/offeringTable-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a low TABLE with tribute laid out on it. The slab on four legs is the table. Standing at the
back is a stoppered JAR in a ring; the flat round in the middle is a PLATTER with three loaves of BREAD on
it; the two small drums at the right are CUPS.

The table is gilded — gold leaf over wood, a flat warm ochre-yellow — worn to dark timber along the top's
front edge and at the feet. Its legs end in carved BULL'S HOOVES. The platter and the cups are pale
creamy alabaster with thin gold rims. The jar is alabaster too, its stopper sealed with grey clay stamped
with a mark. The loaves are baked ochre-brown and floury, the one plain thing on a table of treasure.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold market --contents=laid --spin=-21 --colour=#d9a93f --floor=#57534b
yarn import-tile art/masters/props/master/offeringTable.webp --tier=master --name=offeringTable \
  --slot=prop --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/brazier` — gold, burning low

**Attach:**

1. `~/tile-previews/brazier-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a shallow DISH on three splayed legs, burning low. The three legs are a TRIPOD; the wide
shallow vessel is the dish; the low mass inside it is EMBERS; the small nub above them is a FLAME; the bar
laid across the rim is an unburnt STICK.

Gilded bronze — gold leaf over the metal, a flat warm ochre-yellow — worn through to dark green-black
patina on the legs' feet and all round the dish's rim, where the heat has taken it. A band of HIEROGLYPHS
runs round the outside of the dish, cut into the gold and filled dark. The dish's inside is sooted black.
The embers are a dull ember red-orange, matte, brightest at the centre and dark at the edges; the flame is
a small ochre-orange tongue with no glow around it and no light thrown on the metal. The stick is charred
black at one end and pale timber at the other.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold brazier --lit=1 --spin=14 --colour=#d9a93f --floor=#57534b
yarn import-tile art/masters/props/master/brazier.webp --tier=master --name=brazier --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/basin` — an alabaster libation basin, gold rim

**Attach:**

1. `~/tile-previews/basin-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a shallow BASIN on a stand. The three splayed legs and the drum they meet are the STAND; the
flared open vessel above it is the basin; the ring round its top edge is the RIM; the dark disc inside it
is WATER.

The basin is pale creamy ALABASTER, faintly banded, its wall thin enough at the rim to look translucent,
dulled with dust in the hollow of the flare. The rim ring is GILDED — gold leaf, a flat warm ochre-yellow,
worn through to stone at the front where it is touched. The stand is black granite with a gold collar on
the drum.

The water is a still dark surface, not a hole: a flat dark green-grey, lighter where it meets the rim, with
a pale line of dried salt on the stone just above the waterline.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold basin --contents=bowl --spin=-9 --colour=#d9a93f --floor=#57534b
yarn import-tile art/masters/props/master/basin.webp --tier=master --name=basin --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/shelf` — a tribute shelf of gold vessels and inlay boxes

**Attach:**

1. `~/tile-previews/shelf-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: SHELVING with treasure stacked in it. The frame with a shelf across its middle is the unit. In
the upper opening stand two round-bellied VESSELS with short necks. In the lower one are two stacked flat
BOXES at the left and a taller drum-shaped JAR at the right. Lying on the top course is a flat slab, a
BOX LID.

The frame is black granite, close-grained, dressed smooth, and the openings behind the objects are in deep
shade. The two vessels are GILDED — gold leaf, a flat warm ochre-yellow, worn to dark metal on their
shoulders. The stacked boxes are dark timber with lids of blue-green FAIENCE inlay set in gold strips, and
the deep blue in the pattern is lapis. The drum jar is pale creamy alabaster. The lid on the top course is
gilded, with a cartouche cut into it and filled dark.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold shelf --spin=17 --colour=#d9a93f --floor=#57534b
yarn import-tile art/masters/props/master/shelf.webp --tier=master --name=shelf --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

---

## Gods — sixteen

The rank's whole tomb, and the largest block left in the file: two figures, ten chamber props and five
wall items. It was the biggest gap in the census by a distance — 257 rooms — and until now only the
figures and the wall items were written down, which is the reason this section is where the file grew.

**Four of the wall items contain a VOID**: a black opening that must come back black. The shrine, the
niche and the shaft are the same rectangle if their frames are not what tells them apart, so the frame is
what each prompt names first.

**And this rank asks for things a prop cannot be.** Its brief is full of absences — a slab with no
supports, lights with nothing holding them, a shaft with no bottom, a column of light — and there is no
geometry for any of that, because a scaffold's job is the projection and the pose. So three of these
prompts PAINT A PART OUT: the reference renders the stem, the arm or the legs so the rest is placed
correctly, and the prompt says to paint them the plain magenta of the background. The import keys magenta
BEFORE it masks, so a part painted out arrives as a keyed hole rather than as stone. It also means those
tiles fail Step 2's piece count by design — that gate is for a prop meant to be one thing, and these are
not.

**`wizard/crystal` is BLOCKED**, alone in this file, on a primitive nobody has written. Its entry says so
and carries no prompt; `yarn repaint` therefore does not list it, and the twenty-seven rooms behind it
are the best argument for the next piece of geometry.

### `wizard/statue` — Ra-Horakhty, falcon-headed, standing

**Attach:**

1. `~/tile-previews/statue-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF.

The object: RA-HORAKHTY, a standing figure with a falcon's head, cut from one block of calcite. The
tapering block above his head is the SUN DISC he wears — carve it round, and it sits on the crown of his
skull rather than floating over it. The block across his hips is a KILT.

IT IS A CARVED OBJECT AND NOT A CREATURE, and this matters more than any other line here. Egyptian
statuary is BLOCK-CARVED: flat planes, hard arrises, and the figure never leaves the block it was cut
from. His upper arms stay joined to his sides, the stone between his advanced leg and the block behind it
is never cut through, and there is no daylight anywhere between a limb and the stone behind it. Nothing is
undercut and nothing projects past the front edge of the plinth.

NO ANATOMY IS MODELLED: no muscle bellies, no nipples, no navel, no tendons, no separated toes, and not
one highlight on a shoulder or a knee. He has no expression, no gesture and no lifelike proportions. This
is a cult object with a fixed face, not a character.

The stone is one material throughout, the figure and the plinth alike. Do not paint a creature standing
in front of a stone slab.

THE REFERENCE IS A ROUGHED-OUT BLOCK. It is stone cut to the pose and deliberately left fat, and your job
is to take the last of the waste off it.

CHANGE, freely, and ONLY this: the contour of the figure himself, and the shape of his head, which is a
FALCON'S and not a man's — a curved beak, a domed skull, no muzzle. Cut those, and only by CUTTING: every
mass stays square-shouldered and stays recognisably the mass it already is.

CARVE INWARD ONLY. Every cut goes INSIDE the rough shape you were given — take stone away, never add it
outside the block's outline. Nothing may end up further left, right, higher or lower than the rough shape
reaches.

EVERYTHING ELSE IS FIXED, and these five are not negotiable:

1. THE FRAME. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square.
2. THE PERSPECTIVE, THE PROJECTION, THE ANGLE AND THE ROTATION ARE THE REFERENCE'S. Take all four from the reference image exactly and do not reason about them: whatever it does with verticals, with top faces, with depth and with which way the object is turned, do the same. It is not a photograph and not an isometric view, and it is not for you to correct into either. This is the ONE thing about the picture you are given rather than asked for.
3. HE STANDS, facing the viewer, one leg advanced. Both legs stay separate — do not merge them into a column.
4. THE PLINTH IS EXACTLY AS THE REFERENCE DRAWS IT — its angle, its rotation, how much of its top shows, how its edges run. Do not swing it round, do not flatten it, do not straighten it.
5. THE PLACEMENT AND THE SIZE. Every part stays where the reference puts it, and the whole object stays as tall and as wide in the frame as it already is.

Polished calcite, cool green-white, seamless and without a tool mark or a speck of dust on it. It is lit
FROM WITHIN AND FROM BENEATH: the stone is faintly brighter at its lower edges and in the hollows, as
though the light is coming up through it, and there is no shadow anywhere on the figure itself. His eye is
a flat pale ring. The sun disc is a flat pale gold, a colour and not a shine. Star-field inlay runs in a
band round the plinth — small pale points in dark stone.

Any light in this is a flat pale colour. No glow, no bloom, no rays, no highlight.

You are re-carving a shape, not re-staging a photograph. If the plinth ends up pointing away from the viewer, the projection is wrong however good the figure is.

ANYTHING DRAWN OUTSIDE THE ROUGH SHAPE IS CUT OFF, fingers and toes included, and a clipped limb reads as an amputation. Nothing is added below the plinth either — no ground, no shadow, no floor.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold statue --contents=standing --spin=5 --colour=#8fd9bd --colour-figure=#7fa596 --floor=#5a8074
yarn import-tile art/masters/props/wizard/statue.webp --tier=wizard --name=statue --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `wizard/sarcophagus` — open, empty, radiant

The only coffin in the set rendered with `--open`, because the brief's row for this rank is three words
and one of them is EMPTY. A hollow is geometry, not paint: the VOID panel down its front is what makes it
read as opened rather than as a coffin with a dark stripe.

**Attach:**

1. `~/tile-previews/sarcophagus-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF.

Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. No perspective and no vanishing point: verticals stay vertical, horizontals stay horizontal.

The object: an OPEN, EMPTY COFFIN, standing upright against its own plinth, seen from the front. It is
body-shaped — narrow at the head, widest at the shoulders, tapering to the feet. The lid is GONE. The dark
panel down the front is the HOLLOW INSIDE, and there is nothing in it.

It stands, and it is open and empty. Do not lay it down, do not put a lid on it, and do not put a body,
a wrapping or an object inside it.

Polished calcite, cool green-white, seamless and without a tool mark or a speck of dust. It is lit FROM
WITHIN: the shell is faintly brighter along its inner edges, as though the light is coming up out of the
hollow, and there is no cast shadow on the stone anywhere.

The HOLLOW is the subject. It is dark but it is not black: a deep cool green-grey, a little lighter where
it meets the rim, so it reads as a lined space with nothing in it rather than as a hole punched through
the case. No pink and no purple anywhere in it. A band of star-field inlay runs round the plinth — small
pale points in dark stone.

Any light in this is a flat pale colour. No glow, no bloom, no rays, no highlight.

THE REFERENCE IS A ROUGHED-OUT BLOCK, NOT A FINISHED COFFIN. It is timber cut to the shape and left
square, and your job is to take the last of the waste off it.

CHANGE, freely, and ONLY this: the OUTLINE of the coffin itself. An anthropoid coffin is narrow at the
head, widest at the shoulders and tapers to the feet, and every edge of it is a curve — cut all of that.
The head is a rounded mass and not a cube, the shoulders slope, the arms are rounded limbs lying on the
chest. If a face is drawn on a square plaque and the arms are drawn as rectangular bars, the block has
been painted rather than carved.

CARVE INWARD ONLY. Every curve you cut goes INSIDE the rough shape you were given — take timber away,
never add it outside the block's outline. Nothing may end up further left, right, higher or lower than
the rough shape reaches.

EVERYTHING ELSE IS FIXED, and these five are not negotiable:

1. THE FRAME. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square.
2. THE PERSPECTIVE, THE PROJECTION, THE ANGLE AND THE ROTATION ARE THE REFERENCE'S. Take all four from the reference image exactly and do not reason about them: whatever it does with verticals, with top faces, with depth and with which way the object is turned, do the same. It is not a photograph and not an isometric view, and it is not for you to correct into either.
3. IT STANDS UPRIGHT, propped against its own plinth, facing the viewer. It does not lie down and it does not lean away.
4. THE PLINTH IS EXACTLY AS THE REFERENCE DRAWS IT — its angle, its rotation, how much of its top shows, how its edges run. It is a SLAB the coffin stands on and not a flat panel behind it: do not swing it round, do not flatten it, do not straighten it, and do not lose the top face it shows you.
5. THE PLACEMENT AND THE SIZE. Every part stays where the reference puts it, and the whole object stays as tall and as wide in the frame as it already is.

You are re-carving a shape, not re-staging a photograph.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold statue --contents=mummiform --open=1 --spin=-9 --colour=#8fd9bd --colour-figure=#7fa596 --floor=#5a8074
yarn import-tile art/masters/props/wizard/sarcophagus.webp --tier=wizard --name=sarcophagus --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `wizard/chestProp` — a reliquary of light

**This is the TREASURE NODE's art, not a room's furniture.** No pool authors a chest any more — a
chest that opens and a chest that is furniture cannot be the same picture — so `yarn art-census` counts
zero rooms for it and every treasure room in the rank draws it beside its marker.

Thirty-five rooms, the largest single gap left in the file.

**Attach:**

1. `~/tile-previews/chestProp-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a CHEST on four short feet. The band round its top is where the LID meets the body. Above that
the three slabs stepping out one over the other are a CAVETTO CORNICE forming the lid. The sunken
rectangle on the front face is an INLAID PANEL.

Polished calcite, cool green-white, seamless and without a tool mark or a speck of dust on it, its walls
thin enough to look faintly translucent at the cornice's steps. It is LIT FROM WITHIN: the stone is palest
along the lower edge of each step and in the panel's recess, as though what the chest holds is shining
through it, and there is no shadow anywhere on the object. The inlaid panel is a flat pale gold, a colour
and not a shine, with a band of star-field inlay along the lid — small pale points in dark stone.

Any light in this is a flat pale colour. No glow, no bloom, no rays, no highlight.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold sealedChest --contents=cavetto --spin=-19 --colour=#8fd9bd --floor=#5a8074
yarn import-tile art/masters/props/wizard/chestProp.webp --tier=wizard --name=chestProp --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `wizard/crystal` — a calcite cluster lit from inside

**BLOCKED ON GEOMETRY, and it is the only entry in this file that is.** There is no `crystal` primitive:
the merchant's is a lump part-cut from the wall and the priest's a natron crust in a cut, and neither has
been modelled either. Twenty-seven rooms wait on it, which makes it the most valuable primitive still
unwritten. It stays here so the backlog is honest — do not paste this one until a scaffold exists.

What it needs from geometry: a cluster of four or five prisms of different heights leaning out of a common
base, each a four- or six-sided column cut off at a slant. Flat faces, because `prim_statue` records what
a smooth mass does under this shear — it shades uniformly and reads as a blob — and a crystal is the one
subject where flat faces are also the truth.

### `wizard/jarRack` — vessels holding nothing

**Attach:**

1. `~/tile-previews/jarRack-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a rack holding FOUR VESSELS, and no two are the same shape. The two uprights and two rails are
the RACK. From the left: a squat lidded JAR with a small knob on its lid; a tall footed VASE — a round
belly on a stem standing on its own foot, with a long neck; then two short wide-shouldered JARS with flat
lids.

THEY HOLD NOTHING, and that is the subject. Every vessel is open to the eye: the stone of each is pale
enough to see into, and where a jar's belly should hold shadow it holds the same clear pale stone as its
wall. Nothing is sealed, nothing is stoppered, nothing is full.

Polished calcite throughout, cool green-white, seamless and without a tool mark or a speck of dust. The
rack is the same stone as the vessels. It is all LIT FROM WITHIN AND FROM BENEATH: palest at the lower
edge of every belly and in every hollow, as though the light comes up through the stone, and there is no
shadow anywhere on the object.

Any light in this is a flat pale colour. No glow, no bloom, no rays, no highlight.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold jarrack --contents=vessels --spin=13 --colour=#8fd9bd --floor=#5a8074
yarn import-tile art/masters/props/wizard/jarRack.webp --tier=wizard --name=jarRack --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `wizard/offeringTable` — a slab with no supports, offerings hovering

**Attach:**

1. `~/tile-previews/offeringTable-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a low TABLE with offerings laid on it. The slab on four legs is the table. Standing at the
back is a JAR in a ring; the flat round in the middle is a PLATTER with three loaves of BREAD on it; the
two small drums at the right are CUPS.

THE TABLE HAS NO SUPPORTS. The four legs in the reference are there to hold the slab up for you and are
not part of what you paint: paint them as EMPTY AIR, the plain magenta of the background, so the slab
floats with nothing under it. Everything above the slab stays exactly where the reference puts it.

Polished calcite, cool green-white, seamless and without a tool mark or a speck of dust on it. The slab,
the jar, the platter, the cups and the loaves are all the same stone — nothing here is bread or clay any
more, only the shape of it cut in calcite. It is LIT FROM WITHIN AND FROM BENEATH: palest along the slab's
lower edge and under each object, as though the light comes up through it, and there is no shadow anywhere
on the object. A band of star-field inlay runs along the slab's front edge — small pale points in dark
stone.

Any light in this is a flat pale colour. No glow, no bloom, no rays, no highlight.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

**The legs are painted OUT, and the mask keeps them out.** `--mask` cuts the return to the render's own
alpha, so a leg painted magenta arrives as a keyed hole rather than as stone — the import keys magenta
BEFORE it masks, which is the same order that leaves the altar its eight transparent pixels. If the
generator paints them anyway, the tile is still correct and the table simply has legs; re-roll only if the
hovering reads as worth another paste.

Then, once the return is in `~/Downloads`:

```sh
scaffold market --contents=laid --spin=-15 --colour=#8fd9bd --floor=#5a8074
yarn import-tile art/masters/props/wizard/offeringTable.webp --tier=wizard --name=offeringTable --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `wizard/basin` — a pool with stars in it and no bottom

**TAKES `--context`, the second entry in the file to need it.** A hole cannot be a product shot: with the
surface missing the same picture is equally a tank, a panel or a flat pattern, and the priest's sacred
pool spent five rolls proving it. `--context=1.04x0.74` on the handed-over render alone lays the rank's
own floor round the object with a hole of exactly that size cut in it, running off all four edges of the
frame. The mask is rendered without it, so no floor reaches the tile. `prop-pipeline.md` has the laws;
the exact command is under "Regenerating the attachments".

**No `--seat`.** The coping is bedded flush with the paving, so nothing on this prop stands above the
floor and there is nothing to cast — the priest's pool records why a bar of shadow under a hole is the one
thing that makes a hole read as a slab.

**Attach:**

1. `~/tile-previews/basin-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A single object painted in flat matte gouache, seen from above and slightly in front, in the same raked Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.
view as the reference. Portrait, two units wide by three tall, exactly as the reference. No perspective
and no vanishing point: verticals stay vertical, horizontals stay horizontal.

The scene: a POOL cut down into a stone floor. The whole frame is that floor, and the pool is a hole in
it. You are painting a floor with a pool in it, not an object standing on a surface.

The pale field filling the frame is the PAVING. The dark rectangle sunk into it is the pool. The low
border running all the way round it is a stone COPING, bedded flush with the paving on all four sides, and
the length of it nearest you passes IN FRONT of the pool. The four ledges at the left, the lowest of them
below the surface, are STEPS walking down into it.

THE POOL HAS NO BOTTOM AND IT HAS STARS IN IT. What fills the opening is not water and not stone: it is
NIGHT, a deep blue-black going down further than the floor is thick, with small pale STARS scattered in
it, smaller and fainter toward the far end. Nothing floats on it and nothing reflects off it. Do not paint
a floor, a wall or a back panel inside the opening — paint depth.

Nothing here is a tank, a tub, a trough or a basin, and nothing has an outside you could see. NOTHING
STANDS ABOVE THE PAVING — not even the coping, which is bedded level with it, its top face in the same
plane as the slabs it is set into.

The paving is polished calcite, cool green-white, seamless and without a tool mark or a speck of dust. The
ruled grid across the whole frame gives the JOINTS between the slabs; keep every one of them where it is,
and let a thin line of pale light lie in each joint, so the paving reads as one continuous floor running
out of the picture on all four sides. The coping is the same stone in one unbroken course with no joints
in it, palest along its inner edge where it meets the night, and there is no shadow beside it.

Any light in this is a flat pale colour. No glow, no bloom, no rays, no highlight.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold basin --contents=pool --colour=#8fd9bd --floor=#5a8074
yarn import-tile art/masters/props/wizard/basin.webp --tier=wizard --name=basin --slot=prop \
  --filter=smooth --mask="$OBJ"
```

### `wizard/shelf` — a ledge of grown calcite, things resting on nothing

**Attach:**

1. `~/tile-previews/shelf-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: SHELVING with things standing in it. The frame with a shelf across its middle is the unit. In
the upper opening stand two round-bellied VESSELS with short necks. In the lower one are two stacked flat
BOXES at the left and a taller drum-shaped JAR at the right. Lying on the top course is a flat slab, a
BOX LID.

THE LEDGE IS GROWN, NOT BUILT. It is one piece of calcite that has crystallised into the shape of
shelving — no joints, no courses, no dressed faces, no mason's marks. Its edges are very slightly uneven
the way a crystal face is, never the way a cut stone is.

Polished calcite throughout, cool green-white, seamless and without a tool mark or a speck of dust. Every
object on it is the same stone as the ledge, so nothing reads as timber, metal or clay. It is LIT FROM
WITHIN AND FROM BENEATH: palest at the lower edge of the shelf and under each object, as though the light
comes up through the stone. The openings behind the objects are NOT in shade — they are the same pale
stone, so nothing has a dark side and nothing is seen to rest on anything.

Any light in this is a flat pale colour. No glow, no bloom, no rays, no highlight.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold shelf --spin=-13 --colour=#8fd9bd --floor=#5a8074
yarn import-tile art/masters/props/wizard/shelf.webp --tier=wizard --name=shelf --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `wizard/shrine` — a window on the cosmos

**Attach:**

1. `~/tile-previews/shrine-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a SHRINE — a box standing on a plinth, the slab stepping out over it a CAVETTO CORNICE, and
the opening in its front standing open.

WHAT IS INSIDE IS THE NIGHT SKY, and it is the subject. The opening is not a dark interior and not a box
with a back to it: it is a WINDOW ON THE COSMOS, a deep blue-black going back further than the shrine is
deep, with pale STARS scattered through it, denser toward the middle and fainter at the edges. Do not
paint a back panel, a floor or a wall behind them. Nothing stands in the opening.

The shrine itself is polished calcite, cool green-white, seamless and without a tool mark or a speck of
dust. It is LIT FROM WITHIN AND FROM BENEATH: palest along the cornice's lower step and round the
opening's rim, as though the light comes up through the stone, and there is no shadow anywhere on it. A
band of star-field inlay runs along the plinth — small pale points in dark stone, the same night in
miniature as the opening holds whole.

Any light in this is a flat pale colour. No glow, no bloom, no rays, no highlight.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold shrine --spin=-11 --colour=#8fd9bd --floor=#5a8074
yarn import-tile art/masters/props/wizard/shrine.webp --tier=wizard --name=shrine --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `wizard/lamp` — lights with nothing holding them

**Attach:**

1. `~/tile-previews/lamp-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a LAMP TREE with three lights. The flared cone on the floor is its FOOT, the upright above it
the STEM, and the horizontal bar across the stem the ARM. At each end of the arm and at the top of the
stem is a shallow SAUCER; over each saucer is a domed SHADE; between saucer and shade is a small nub of
LIGHT. The centre light stands higher than the two on the arm.

Count them: there are three lights.

NOTHING HOLDS THEM UP. The stem and the arm in the reference are there to place the lights for you and are
not part of what you paint: paint the stem and the arm as EMPTY AIR, the plain magenta of the background,
so the three lights and their saucers hang with nothing between them. Keep the foot. Everything stays
exactly where the reference puts it.

The foot, the saucers and the shades are polished calcite, cool green-white, seamless and without a tool
mark or a speck of dust, thin enough at the shades to look faintly translucent. Each light is a flat pale
gold, a colour and not a shine, with no flame and no wick. The stone is palest where it is nearest a
light. There is no shadow anywhere on the object.

Any light in this is a flat pale colour. No glow, no bloom, no rays, no highlight.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

**Painting a part OUT is the gods' rank trick and it has a ceiling**: `--mask` cuts the return to the
render's alpha, and the import keys magenta first, so a stem painted magenta arrives as a keyed hole. The
piece count then reports three or four islands instead of one, which is correct here and not a fault — the
gate in `prop-pipeline.md` Step 2 applies to a prop that is meant to be one thing, and this one is not.

Then, once the return is in `~/Downloads`:

```sh
scaffold lamp --contents=tree --spin=-8 --colour=#8fd9bd --floor=#5a8074
yarn import-tile art/masters/props/wizard/lamp.webp --tier=wizard --name=lamp --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `wizard/pillar` — a column of light

**Attach:**

1. `~/tile-previews/pillar-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a COLUMN, running from the floor up out of the top of the picture, tapering very slightly as
it rises. The three collars round it are BANDS.

IT IS A COLUMN OF LIGHT. The shaft is not stone: it is a standing body of pale light, a flat pale
green-white all the way up, palest at its lower edge where it meets the floor and cooling very slightly as
it rises. It has no grain, no joints, no courses and no relief. It is a flat colour and not a beam — no
rays, no bloom, nothing streaming out of it.

The three bands ARE stone: polished calcite, cool green-white, seamless and without a tool mark or a speck
of dust, each set with star-field inlay — small pale points in dark stone. They are the only part of this
with an edge you could touch, and they are what proves the shaft has none.

Any light in this is a flat pale colour. No glow, no bloom, no rays, no highlight.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold palm --contents=banded --spin=6 --colour=#8fd9bd --floor=#5a8074
yarn import-tile art/masters/props/wizard/pillar.webp --tier=wizard --name=pillar --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `wizard/niche` — a niche holding one star

**NO ROOM AT THIS RANK DRAWS A NICHE TODAY**, so `art-census` does not list it and painting it changes
nothing on the map until the gods' wall pool includes one. It is the only entry in the file in that
position, and it is kept because the brief asks for it and because a pool is a one-line change where a
painting is a paste. Do the ones with rooms behind them first.

**Attach:**

1. `~/tile-previews/niche-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a recess cut into a wall, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, two units wide by one tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a niche with a single star in it. The frame around the opening is the SURROUND — jambs, lintel
and sill; the opening itself is black, a piece of night sky; the six-pointed shape floating in the middle
of it is one STAR.

The surround is polished calcite, cool green-white, seamless and without tool marks or dust. The opening is
a deep even black — not a wall in shadow, but night. The star is a flat pale colour, cool white with the
faintest green in it, and it does not glow: it has no halo, no rays and it throws no light on the surround.

The near-black opening is a HOLE and must stay black — paint darkness in it, never a wall, a floor or a back panel. No pink and no purple anywhere in it.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold niche --contents=star --shear=0.5 --width=448 --height=224 --sun=0
yarn import-tile art/masters/props/wizard/niche.webp --tier=wizard --name=niche --slot=wall \
  --filter=smooth --mask="$OBJ" --headroom=0.18
```

### `wizard/sconce` — a crystal bracket, light with no lamp

**Attach:**

1. `~/tile-previews/sconce-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, two units wide by one tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a crystal bracket on a wall, with light on it and no lamp anywhere. The upright plate at the
left is fixed to the WALL; the bar reaching right is the ARM; the diagonal below it is a BRACE; the three
tapering spikes standing on the arm are CRYSTAL SHARDS; the rounded shape nested among their tips is the
LIGHT itself.

The bracket and the shards are the same polished calcite, cool green-white, seamless. The shards are
faceted and slightly translucent, a little paler at their tips. The light is a flat pale cool colour sitting
among them — there is no lamp, no wick, no flame and no vessel for anything to burn in, and it casts no
glow, no rays and no brightness onto the arm.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold sconce --contents=crystal --shear=0.5 --width=448 --height=224 --sun=0 --margin=1.4
yarn import-tile art/masters/props/wizard/sconce.webp --tier=wizard --name=sconce --slot=wall \
  --filter=smooth --mask="$OBJ" --headroom=0.18
```

### `wizard/wallShrine` — a shrine that is only an opening

**Attach:**

1. `~/tile-previews/wallshrine-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, two units wide by one tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a shrine cabinet on a wall with nothing inside it. The wide slab over the top is a CAVETTO
CORNICE and the slab under it is the PLINTH, both overhanging the box between them; the uprights at the
sides are JAMBS; between them the opening is black and completely empty.

The cornice, plinth and jambs are polished calcite, cool green-white, seamless, without tool marks or dust,
and light leaks faintly from the joints between them. The opening is a deep even black.

The near-black opening is a HOLE and must stay black — paint darkness in it, never a wall, a floor or a back panel. No pink and no purple anywhere in it. There is no statue, no door, no offering and no back wall in it: the shrine is an opening and
nothing else, and that emptiness is the subject.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold wallShrine --contents=opening --shear=0.5 --width=448 --height=224 --sun=0 --colour=#8fd9bd
yarn import-tile art/masters/props/wizard/wallShrine.webp --tier=wizard --name=wallShrine --slot=wall \
  --filter=smooth --mask="$OBJ" --headroom=0.18
```

### `wizard/starShaft` — a slot on the night

**Attach:**

1. `~/tile-previews/starshaft-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a slot cut through a wall, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, two units wide by one tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a shaft cut through the stone with stars showing in it. The band around the opening is the
FRAME — a bar above, a bar below, a jamb at each side; the opening itself is black, open night; the three
six-pointed shapes in it are STARS.

The frame is polished calcite, cool green-white, seamless and dustless, with light leaking faintly from its
joints. The opening is a deep even black going right through the wall. The stars are flat pale cool shapes
of three different sizes, and they do not glow: no halos, no rays, no light thrown on the frame.

The near-black opening is a HOLE and must stay black — paint darkness in it, never a wall, a floor or a back panel. No pink and no purple anywhere in it. This is a hole through to the sky, not a picture of the sky hung on a wall.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold starShaft --shear=0.5 --width=448 --height=224 --sun=0
yarn import-tile art/masters/props/wizard/starShaft.webp --tier=wizard --name=starShaft --slot=wall \
  --filter=smooth --mask="$OBJ" --headroom=0.18
```

### `wizard/hanging` — a curtain of aurora

**Attach:**

1. `~/tile-previews/hanging-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

Imports differently: light casts nothing, so it takes NO `--seat` and its scaffold is rendered with `--shadow=0`. `--colour-accent` must name the rank's light or the scaffold goes to the generator in ochre.

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a curtain of light, standing at an angle, hanging from nothing. The whole shape is the CURTAIN:
a broad sheet falling in a few wide vertical folds, its top edge rippling in a slow wave and its lower edge
rippling likewise. There is no pole, no rail, no post and no hook anywhere — do not add one.

It is aurora, not cloth: a flat pale cool green-white, a little deeper in the folds and paler along the
rippling edges, with faint vertical streaks of green and blue-white running down it. It has no weave, no
hem, no seam and no patches. It does not glow — no halo, no rays, nothing lit around it — it is simply a
pale flat colour where the light stands.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold hanging --contents=aurora --spin=47 --colour-accent=<the rank's own light>
yarn import-tile art/masters/props/wizard/hanging.webp --tier=wizard --name=hanging --slot=prop \
  --filter=smooth --mask="$OBJ"
```

---

## Floor scatter — seven

**FLOOR SCATTER IS PLACED BY RULE, not by an author**, so every rank draws all three of `mat`,
`rubblePile` and `rubbleSpill` and a missing one shows on every floor of that rank rather than in a
handful of rooms. `art-census` prints no room count for them for the same reason. That makes these the
cheapest coverage left in the file: five tiles, two primitives already proved, and no new geometry.

The spill and the pile are the SAME primitive at different `--contents`: `rubblePile` is the standing
heap, `rubblePile --contents=spill` the flat scatter, and `--contents=plaster` the nobleman's variant with
two shards leaning on it. Whichever a rank uses for its pile, its spill is `--contents=spill`.

The merchant's three are MORE DRAWINGS of kinds he already has. The renderer picks `<kind>.png`,
`<kind>-2.png` or `<kind>-3.png` per cell and mirrors half of them, so each one painted is another picture
in the rotation and at high clutter his floors stop repeating the same two. Each is a new `--contents`
of the kind's own primitive, a different silhouette with the same language.

### `master/rubbleSpill` — shattered alabaster, gold leaf in the dust

**Attach:**

1. `~/tile-previews/rubbleSpill-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a SPILL of shattered stone lying flat on the floor — a broken alabaster vessel and the pieces
of the gilded fitting it stood in, each at a different angle.

Most pieces are pale creamy ALABASTER, faintly banded, polished on the face that used to show and matt
and sugary on every broken edge. A few are black granite. Lying among them are curled FLAKES OF GOLD LEAF
that have lifted off what they covered — a flat warm ochre-yellow, thin enough to have crumpled, never a
metallic shine — and the dust between the pieces glints with smaller flakes of the same. Two fragments
carry part of a blue-green FAIENCE inlay still set in a strip of gold.

The arrangement of the pieces does not matter and need not match the reference — paint the material and
let the pieces fall where they fall.

No highlights, no gloss, no rim light, no shadow, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold rubblePile --contents=spill --colour=#d9a93f --floor=#57534b
yarn import-tile art/masters/props/master/rubbleSpill.webp --tier=master --name=rubbleSpill --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `wizard/rubbleSpill` — stone shattered from within, edges still lit

**Attach:**

1. `~/tile-previews/rubbleSpill-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a SPILL of shattered stone lying flat on the floor, each piece at a different angle.

Polished calcite, cool green-white, seamless and without a tool mark or a speck of dust on any face that
used to show. IT BROKE FROM WITHIN: every fracture runs outward, and the BROKEN EDGES ARE STILL LIT — each
new face is palest right at its edge, as though the light that was inside the stone has not finished
leaving it, and the pieces lying deepest in the spill are the brightest. Nothing is scorched and nothing
is dirty. There is no dust between them.

The arrangement of the pieces does not matter and need not match the reference — paint the material and
let the pieces fall where they fall.

Any light in this is a flat pale colour. No glow, no bloom, no rays, no highlight.

No highlights, no gloss, no rim light, no shadow, no reflections. Matte throughout. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold rubblePile --contents=spill --colour=#8fd9bd --floor=#5a8074
yarn import-tile art/masters/props/wizard/rubbleSpill.webp --tier=wizard --name=rubbleSpill --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/mat` — a gold-threaded mat

**Attach:**

1. `~/tile-previews/mat-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A flat rectangular MAT seen from above, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a mat laid before a shrine in a king's tomb. It is woven from fine reed in a close plain
weave, running in bands across its width, with a plaited edge all round.

Deep red-brown reed, and GOLD THREAD worked through it: a line of gold running with every third band, and
a broader gold border inside the plaited edge, carrying a row of small woven CARTOUCHES. The gold is a
flat warm ochre-yellow, a colour and not a metal — no shine anywhere in it. The thread has pulled and
broken in the middle where the mat is knelt on, so the gold line goes dotted and then absent across the
centre, and a few loose ends lie on the surface.

Fill the whole shape to its edges. The worn gold is the subject: without it this is a new mat.

No highlights, no gloss, no rim light, no shadow, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold mat --spin=9 --shadow=0.5 --colour=#d9a93f --floor=#57534b
yarn import-tile art/masters/props/master/mat.webp --tier=master --name=mat --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `wizard/mat` — a mat of woven light

**Attach:**

1. `~/tile-previews/mat-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A flat rectangular MAT seen from above, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a mat lying on the floor of the gods' vault, woven from LIGHT rather than from reed. It has
the structure of a mat and none of its substance: a close plain weave running in bands across its width,
with a plaited edge all round, and every strand of it a thread of pale light.

Flat pale green-white throughout, a colour and not a glow. The weave reads as a grid of slightly lighter
and slightly darker strands crossing, and the plaited edge is the palest part of it. It is not frayed, not
worn and not dusty — nothing here decays. Toward the middle the weave is very slightly OPEN, the strands
further apart, so a darker gap shows between them; that is the only variation in it.

Fill the whole shape to its edges.

Any light in this is a flat pale colour. No glow, no bloom, no rays, no highlight.

No highlights, no gloss, no rim light, no shadow, no reflections. Matte throughout. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold mat --spin=9 --shadow=0.5 --colour=#8fd9bd --floor=#5a8074
yarn import-tile art/masters/props/wizard/mat.webp --tier=wizard --name=mat --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

---

## The Sphinx — five

The inside of the Sphinx is cut from the plateau's own bedrock: layered limestone, swept clean of the sand that
keeps burying the outside. Four surfaces, the same loop as the cave's.

### `sphinx/wall-face` — the Sphinx's cut bedrock wall face

**Attach:** `art/masters/surfaces/cave-wall-face.webp` — the cave's face, for the frontal band and the paint only

```
Top-down dungeon game tile art for the inside of the Great Sphinx, a passage cut into the desert bedrock.
The standing face of a wall seen from the front: the plateau's own limestone, cut straight down by masons
and never built: horizontal strata stacked up the face, soft yellow layers worn back a little and harder
grey-buff layers standing proud of them, long diagonal chisel marks across every layer, a few small
hollows where the softest rock crumbled. NOTHING BUILT: no bricks, no blocks, no joints, no mortar, no
paint, no carving, no hieroglyphs.
Pale and lit, catching the lamplight, clearly lighter than the floor in front of it.
HAND-PAINTED digital texture art: matte, visible soft brush texture, grit and fine speckle in the
surface, forms modelled with soft shading. Painted rather than drawn.
NO OUTLINES ANYWHERE — no black contour around anything, no ink, no cel shading, no vector look.
Yellow limestone #b9a179, harder bands #a39a86, top light #d8c49c, shadow #5e4c36. Nothing lighter than
#e6d6b2, nothing darker than #3a2e20.
No text, no letters, no watermark, no logo, no frame, no border, no vignette.
THE ATTACHED IMAGE IS A STYLE REFERENCE ONLY. Match its paint quality and its texture. Do NOT take its
colours or its subject from it.
Flat frontal view, no perspective. A wide band, seamless left to right; the strata run the whole width,
nothing else does. Even lighting.
```

**Prepare:** the generator returns a band about a third of a face's 8:1. Lay three side by side and make it seamless along x; that band is the master, `art/masters/surfaces/sphinx-wall-face.webp`:
`magick band.jpeg band.jpeg band.jpeg +append wide.png && yarn make-seamless --axis=x wide.png`

**Import:** `yarn import-tile art/masters/surfaces/sphinx-wall-face.webp --tier=sphinx --name=wall-face --slot=face --filter=smooth --key=none --headroom=0.14 --repeat=1` (judge the face on a real floor; it is shown as painted)

### `sphinx/threshold` — a step cut in the Sphinx's bedrock

**Attach:** `art/masters/surfaces/starter-threshold.webp` — the merchant's sill, for its camera and proportions only

```
Top-down dungeon game tile art for the inside of the Great Sphinx, a passage cut into the desert bedrock.
A sill where one cut passage meets the next: a low step left standing in the living limestone, its top
worn smooth and slightly dished by feet, chisel marks still on its face, a thin line of fine sand along
its foot. NOTHING LAID: no slab, no joints, no blocks, no paint.
Warm, dim and readable. HAND-PAINTED digital texture art: matte, visible soft brush texture, grit and
fine speckle in the surface, soft shading. Painted rather than drawn.
NO OUTLINES ANYWHERE — no black contour around anything, no ink, no cel shading, no vector look.
Limestone #8a7556, its harder bands #7d7462, shadow #4a3c2b, sand #b39b72. Nothing lighter than #c9b48c,
nothing darker than #2a2117.
No text, no letters, no watermark, no logo, no frame, no border, no vignette.
THE ATTACHED IMAGE IS FOR CAMERA AND PROPORTIONS ONLY. Do NOT take its colours, its cut stone or its
subject from it.
Same camera and proportions as the attached sill. Even lighting.
```

**Import:** `yarn import-tile art/masters/surfaces/sphinx-threshold.webp --tier=sphinx --name=threshold --slot=sill --filter=smooth --key=none`

### `sphinx/wall-panel` — the inscription wall, inside the Sphinx

**Attach:** `art/masters/tombWall/starter.webp` — the merchant's encounter wall, for the frame's proportions only

```
A whole wall inside the Great Sphinx, seen straight on, for a puzzle's backdrop: the plateau's own
limestone cut straight down, horizontal strata of soft yellow and harder grey-buff layers, chisel marks
across them. In the middle of the wall the masons dressed one broad rectangle smooth and flat, a little
paler than the rock around it, its edges softened by age: the place where a line of writing is cut.
LEAVE THAT RECTANGLE PLAIN — no signs, no hieroglyphs, no carving, no cartouche, no figures: the writing
is laid over it by the game. A little fine sand along the foot of the wall, no more; the sand outside
never reached in here. Lamplit, warm, still.
HAND-PAINTED digital art: matte, soft brush texture, grit and speckle. NO OUTLINES — no black contour, no
ink, no cel shading, no vector look.
Yellow limestone #b9a179, harder bands #a39a86, the dressed panel #c9b48c, shadow #5e4c36. Nothing lighter
than #e6d6b2, nothing darker than #3a2e20.
No text, no letters, no watermark, no logo, no frame, no border, no vignette.
THE ATTACHED IMAGE IS A STYLE REFERENCE ONLY, for the frame's proportions and paint quality. Do NOT take
its colours or its subject from it. Same aspect as the reference; do not re-compose it square.
```

**Import:** `yarn import-panel art/masters/tombWall/sphinx.webp --tier=sphinx`

### `sphinx/namePanel` — the Sphinx's name panel, an empty lying cartouche

**New:** the wall the player reads inside the Sphinx (`WALLS.starter_1`): a cartouche, the Horus falcon and the space the sand took. The reading screen writes the signs into it, so the cartouche is EMPTY. Until it lands the screen draws a cartouche of its own.

**Attach:**

1. `art/masters/props/junior/namePanel.webp` — Henut's name panel: the same kind of plate, for its slab, border, rope and flat paint
2. `art/masters/surfaces/cave-wall-face.webp` — the bedrock it is cut in, for the stone only

```
A single flat object, painted in flat matte gouache, on pure magenta #FF00FF. Landscape, exactly seven units wide by five tall. Do not re-compose it square. ONE OBJECT, AND IT FILLS THE FRAME, reaching the left and right edges. The magenta fills the frame around it to its edges: there is no wall, no floor and no surface behind the object. Seen straight on, flat, no perspective.

The object: a NAME PANEL, a flat rectangular slab dressed smooth in the Sphinx's own yellow limestone #c9b48c,
with a narrow red ochre #8a3a2a border, its edges softened by age.

Filling the middle of it, LYING ON ITS SIDE, is one large CARTOUCHE: a long rounded oval of knotted rope,
painted thick in red ochre #8a3a2a, with the tied bar standing upright across its RIGHT end. INSIDE THE
CARTOUCHE IS EMPTY: plain smooth limestone #d8c49c, no signs, no face, no marks at all. Lay the slab, border
and rope out like the first attached painting, turned so the cartouche lies along the slab; take only the
stone's colour from the second. No writing anywhere on the panel.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Inside the Sphinx: the plateau's bedrock, cut and never built, swept clean of sand. Nothing lighter than #e6d6b2, nothing darker than #3a2e20.
```

**Import:** `yarn import-reading art/masters/props/sphinx/namePanel.webp --name=sphinxNamePanel` — then give `WALLS.starter_1.panel` `art: "sphinxNamePanel"`, the image's aspect, and the cartouche's inside as its `signs` rectangle.

## Patrons — seventeen

**IF A GOD COMES BACK AS THE HEAP, `prim_shrine` TAKES `--contents=standing`.** The default contents is
BES — two wide domes, squat and big-headed — so a shrine's god is painted onto or beside a rounded mass.
Both of the priest's went that way and both shipped: Anubis stands beside the heap, Thoth is painted onto
it as a coiled ibis. The flag is there for the god that cannot be — something upright with a staff, or a
long neck that needs a silhouette rather than a lump. It puts a narrow standing figure in the box with a
gap at the neck. Regenerate the attachment if you use it, and remember the mask: a tile already painted
over Bes keeps the Bes scaffold for ever.

**A PATRON IS WHOSE TOMB A PYRAMID IS**, and it reaches the map through one mechanism only: for five
kinds — `statue`, `shrine`, `wallShrine`, `stela` and `mask` — `patronTileUrl` prefers
`<kind>-<patron>.png` over the generic drawing, and falls back silently where that file is absent. So
none of these is a placeholder and nothing on the map is wrong without them. They are the difference
between a rank whose every tomb looks the same and one where the god is legible from the corridor.

**Twenty-seven pairings, not forty-five**, and eight of them have landed. The count grew when dedicated
floors started keeping a room for their god: more rooms show a patron, so more pairings exist to paint.
Re-read `yarn art-census` rather than this number. Nine gods across five kinds is forty-five files, and painting
forty-five is not the job: a god authored on a pyramid holding none of those five kinds draws nothing
whatever, and the same god at another rank is a different painting. `yarn art-census`'s PATRONS section
counts the pairings the world actually makes, in room order, and that list is what this section is.
Re-run it after authoring a journey — a god moved to another pyramid changes which files are worth
having.

**TWO BELOW CAN BE ROLLED TODAY**, and they are only 3 of the 137 rooms still owed here: `junior/statue-thoth`
at 1 room, whose first roll came back a flat elevation, and `expert/wallShrine-anubis` at 2. Six have
landed — Bastet, the vault's three Anubis tiles, and the nobleman's Thoth stela and shrine — 82 rooms
including the two largest pairings in the world. Six of the eight are the nobleman's, worth 79 rooms — 68 of them Anubis's
alone — and his rank is finished, so nothing about them waits on anything.

The other fourteen sit on a kind that is still a placeholder, including
`master/mask-osiris` at 33 rooms, `master/mask-maat` at 32, `wizard/wallShrine-maat` at 19 and
`master/statue-osiris` at 13. A god's variant painted before the kind he varies is out of order twice
over: the rank still draws a dummy in every room no patron reaches, and the variant has nothing to be
judged against. Each blocked entry names what it waits on.

**AND TWO GODS PER RANK IS THE FLOOR FOR ANY OF THIS TO SHOW.** A patron tells one pyramid from another
WITHIN a rank; where a rank names only one god, `<kind>-<god>.png` is its generic drawing under another
name and painting it buys nothing. That was true of the nobleman until the Noble's Hidden Vault was
dedicated to Anubis beside the Temple of Thoth — one line in `spec/junior.ts`, and it is what turned his
three patron tiles from decoration into 68 rooms. Check `art-census` before painting for a rank: starter
still has one visible god, and until it has two its Bastet is exactly this trap.

**Each variant reuses its generic's own scaffold**, so it drops into the same footprint at the same size
and a room reads as the same furniture with a different god on it. Where the generic's scaffold carries a
deity of its own — the pharaoh's shrine has Anubis couchant on its lid — the patron version drops that
`--contents` and takes the plain form instead, because a jackal cannot be repainted into Ma'at.

**The god has to be legible at 56 units, so each prompt names ONE identifying mark and leans on it.**
This is the same argument the canopic jars settled: a face is paint at this size, and what carries it is
the silhouette of a head plus one attribute, never a costume.

| god     | the one mark                                                            |
| ------- | ----------------------------------------------------------------------- |
| anubis  | a jackal's head, black — long muzzle, two tall pointed ears             |
| bastet  | a cat's head, small and round-eared                                     |
| horus   | a falcon's head under the double crown, red round white                 |
| maat    | a woman's head with one tall straight OSTRICH FEATHER standing up on it |
| osiris  | mummiform and wrapped, the tall white ATEF crown with a plume each side |
| ra      | a falcon's head carrying a SUN DISC, the disc ringed by a cobra         |
| sekhmet | a lioness's head carrying a sun disc — a mane where Bastet has none     |
| sobek   | a crocodile's head, long flat snout                                     |
| thoth   | an IBIS head, a long curved down-swept beak                             |

### `master/mask-osiris` — Osiris on the pharaoh's funerary mask

**33 rooms, the biggest patron pairing in the world — and it WAITS ON `master/mask`,** which is still a
placeholder. Paint the generic first: until it exists there is nothing to judge this against, and every
room at the rank that no patron reaches still draws a dummy.

**Attach:**

1. `~/tile-previews/mask-osiris-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, two units wide by one tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a funerary mask hanging on a wall. The rounded mass behind and above is the HEADDRESS; the
oval in front of it is the FACE; the two bars flanking the face are the headdress's LAPPETS hanging down
at the sides; the small block below the chin is the false BEARD; the wide band at the bottom is the broad
COLLAR the mask sits in.

IT IS OSIRIS, and the headdress is his ATEF CROWN rather than a nemes: paint the mass above the face as a
tall smooth white cone, narrowing as it rises, with a single narrow PLUME standing against it on each
side. The lappets hang plain and undecorated below it.

His FACE IS GREEN — a flat dull green, the colour of new growth, which is how Osiris is finished and the
one thing that names him at a glance. The brows and eye rims are inlaid in dark blue lapis. The atef
crown is unpainted white, its plumes banded in ochre and dull green. The beard is dark blue lapis, long
and squared off, and it is PLAITED — cross-hatched, not smooth. The collar is banded faience in
blue-green, dark blue and gold; the gold is a flat warm ochre-yellow.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine anywhere on it.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold mask --shear=0.5 --width=448 --height=224 --sun=0 --margin=1.2 --colour=#d9a93f
yarn import-tile art/masters/props/master/mask-osiris.webp --tier=master --name=mask-osiris --slot=wall \
  --filter=smooth --mask="$OBJ" --headroom=0.18
```

### `master/mask-maat` — Ma'at on the pharaoh's funerary mask

32 rooms. **WAITS ON `master/mask`.**

**Attach:**

1. `~/tile-previews/mask-maat-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, two units wide by one tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a funerary mask hanging on a wall. The rounded mass behind and above is the HEADDRESS; the
oval in front of it is the FACE; the two bars flanking the face are the headdress's LAPPETS hanging down
at the sides; the small block below the chin is a squared TAB; the wide band at the bottom is the broad
COLLAR the mask sits in.

IT IS MA'AT, and one mark names her: a single tall straight OSTRICH FEATHER standing upright out of the
headdress, its shaft dead vertical and its vane splitting to a soft point. Paint the mass above the face
as a plain dark WIG, smooth and close, and stand the feather up out of the middle of it. There is nothing
else on her head.

Her face is gold leaf — a flat warm ochre-yellow, evenly laid, brows and eye rims inlaid in dark blue
lapis. The wig and lappets are solid dark blue lapis, undecorated, so the feather reads against them. The
feather is white with a fine ochre midrib. The collar is banded faience in blue-green, dark blue and
gold.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine anywhere on it.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold mask --shear=0.5 --width=448 --height=224 --sun=0 --margin=1.2 --colour=#d9a93f
yarn import-tile art/masters/props/master/mask-maat.webp --tier=master --name=mask-maat --slot=wall \
  --filter=smooth --mask="$OBJ" --headroom=0.18
```

### `wizard/wallShrine-maat` — Ma'at's feather in the gods' opening

19 rooms. **WAITS ON `wizard/wallShrine`.** The generic is an opening with nothing in it at all, and
that emptiness is its subject; a patron version is the same opening with ONE thing in it.

**Attach:**

1. `~/tile-previews/wallShrine-maat-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, two units wide by one tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a shrine cabinet on a wall. The wide slab over the top is a CAVETTO CORNICE and the slab
under it is the PLINTH, both overhanging the box between them; the uprights at the sides are JAMBS;
between them is the opening.

Inside the opening, and nothing else in it, stands a single tall OSTRICH FEATHER — Ma'at's feather —
upright, its shaft dead vertical and its vane splitting to a soft point. It is drawn as a flat pale
green-white light against the dark of the opening, a colour and not a glow, and it does not touch the
sides or the top.

The cornice, plinth and jambs are polished calcite, cool green-white, seamless, without tool marks or
dust, and light leaks faintly from the joints between them. The opening behind the feather is a deep even
black going back further than the box is deep.

The opening is a HOLE and stays black — paint darkness in it, never a wall, a floor or a back panel. No pink and no purple anywhere in it.

Any light in this is a flat pale colour. No glow, no bloom, no rays, no highlight.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold wallShrine --contents=opening --shear=0.5 --width=448 --height=224 --sun=0 --colour=#8fd9bd
yarn import-tile art/masters/props/wizard/wallShrine-maat.webp --tier=wizard --name=wallShrine-maat --slot=wall \
  --filter=smooth --mask="$OBJ" --headroom=0.18
```

### `master/statue-osiris` — the pharaoh's Osiris colossus, as his patron

13 rooms. **WAITS ON `master/statue`.** That entry already asks for Osiris, so this file is very nearly
the same painting; it exists because the resolver reads a filename and the generic has to stay generic
for the rooms no patron reaches. When `master/statue` lands, roll this one from the same prompt with the
atef crown and the green face pushed harder, and keep the generic drier.

**Attach:**

1. `~/tile-previews/statue-osiris-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF.

The object: a colossal statue of OSIRIS, cut from one block of black granite. The slab at the bottom is
the PLINTH. The tapering block on his head is his ATEF CROWN — a tall smooth cone with a narrow plume
standing against it on each side. The block across his hips is a KILT. He holds a CROOK and a FLAIL
crossed over his chest, two short staffs, and they must not stand out past the edges of his own
shoulders.

IT IS A CARVED OBJECT AND NOT A PERSON. Egyptian statuary is BLOCK-CARVED: flat planes, hard arrises, and
the figure never leaves the block. His upper arms stay joined to his sides, the crook and flail stay flat
against his chest, the stone between his advanced leg and the block behind it is never cut through.
Nothing is undercut and nothing projects past the front edge of the plinth. No anatomy is modelled and no
highlight sits on a shoulder or a shin.

GILDED, and his FACE AND HANDS ARE GREEN. Gold leaf over the granite everywhere else — a flat warm
ochre-yellow, worn through to the dark stone on the shins, the forearms and the crown's front edge, which
is every surface a hand reaches. His face and hands are a flat dull green, the colour of new growth,
which is how Osiris is finished and the one thing that names him at a glance. The atef crown is
unpainted white with its plumes banded ochre and dull green. The plinth is black granite with a gilded
band along its front.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

THE REFERENCE IS A ROUGHED-OUT BLOCK. It is stone cut to the pose and deliberately left fat, and your job
is to take the last of the waste off it.

CHANGE, freely, and ONLY this: the contour of the figure himself, and only by CUTTING. A shoulder gets
its slope, a calf its front arris, a jaw its plane. These are chisel cuts on a block, not modelling in clay — every mass stays square-shouldered and stays recognisably
the mass it already is.

CARVE INWARD ONLY. Every cut goes INSIDE the rough shape you were given — take stone away, never add it
outside the block's outline. Nothing may end up further left, right, higher or lower than the rough shape
reaches.

EVERYTHING ELSE IS FIXED, and these five are not negotiable:

1. THE FRAME. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square.
2. THE PERSPECTIVE, THE PROJECTION, THE ANGLE AND THE ROTATION ARE THE REFERENCE'S. Take all four from the reference image exactly and do not reason about them: whatever it does with verticals, with top faces, with depth and with which way the object is turned, do the same. It is not a photograph and not an isometric view, and it is not for you to correct into either. This is the ONE thing about the picture you are given rather than asked for.
3. HE STANDS, facing the viewer, one leg advanced. Both legs stay separate — do not merge them into a column or a mummy wrap.
4. THE PLINTH IS EXACTLY AS THE REFERENCE DRAWS IT — its angle, its rotation, how much of its top shows, how its edges run. Do not swing it round, do not flatten it, do not straighten it.
5. THE PLACEMENT AND THE SIZE. Every part stays where the reference puts it, and the whole object stays as tall and as wide in the frame as it already is.

You are re-carving a shape, not re-staging a photograph. If the plinth ends up pointing away from the viewer, the projection is wrong however good the figure is.

ANYTHING DRAWN OUTSIDE THE ROUGH SHAPE IS CUT OFF, fingers and toes included, and a clipped limb reads as an amputation. Nothing is added below the plinth either — no ground, no shadow, no floor.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold statue --contents=standing --spin=-12 --colour=#d9a93f --colour-figure=#8a7434 --floor=#57534b
yarn import-tile art/masters/props/master/statue-osiris.webp --tier=master --name=statue-osiris --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `wizard/wallShrine-ra` — Ra's disc in the gods' opening

12 rooms. **WAITS ON `wizard/wallShrine`.**

**Attach:**

1. `~/tile-previews/wallShrine-ra-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, two units wide by one tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a shrine cabinet on a wall. The wide slab over the top is a CAVETTO CORNICE and the slab
under it is the PLINTH, both overhanging the box between them; the uprights at the sides are JAMBS;
between them is the opening.

Inside the opening, and nothing else in it, hangs a single SUN DISC — Ra's disc — a plain flat circle,
centred, touching nothing. A COBRA is coiled once round it, its head raised at the disc's right edge, so
the circle is not a bare ring. The disc is a flat pale gold, a colour and not a shine.

The cornice, plinth and jambs are polished calcite, cool green-white, seamless, without tool marks or
dust, and light leaks faintly from the joints between them. The opening behind the disc is a deep even
black going back further than the box is deep.

The opening is a HOLE and stays black — paint darkness in it, never a wall, a floor or a back panel. No pink and no purple anywhere in it.

Any light in this is a flat pale colour. No glow, no bloom, no rays, no highlight — the disc is a circle of flat colour and casts nothing.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold wallShrine --contents=opening --shear=0.5 --width=448 --height=224 --sun=0 --colour=#8fd9bd
yarn import-tile art/masters/props/wizard/wallShrine-ra.webp --tier=wizard --name=wallShrine-ra --slot=wall \
  --filter=smooth --mask="$OBJ" --headroom=0.18
```

### `master/statue-maat` — Ma'at in the pharaoh's tomb

7 rooms. **WAITS ON `master/statue`.**

**Attach:**

1. `~/tile-previews/statue-maat-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF.

The object: a standing statue of MA'AT, cut from one block of black granite. The slab at the bottom is
the PLINTH. The block across her hips is a long sheath DRESS reaching her ankles. The tapering block on
her head is her WIG, and standing up out of it is her one attribute.

HER ONE MARK IS THE FEATHER: a single tall straight OSTRICH FEATHER standing upright out of the top of
her wig, shaft dead vertical, vane splitting to a soft point. Carve it out of the tapering block the
reference gives you. Nothing else identifies her and nothing else needs to.

IT IS A CARVED OBJECT AND NOT A PERSON. Egyptian statuary is BLOCK-CARVED: flat planes, hard arrises, and
the figure never leaves the block. Her upper arms stay joined to her sides, the stone between her legs is
never cut through, nothing is undercut and nothing projects past the front edge of the plinth. No anatomy
is modelled and no highlight sits on a shoulder.

Black granite, close-grained and dressed smooth. GILDED in three places only: the feather, the broad
collar at her throat and the band round the plinth, all a flat warm ochre-yellow worn through to the
stone along their lower edges. Her face, arms and the dress are bare polished granite. The gold on the
feather is what carries her across a room.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

THE REFERENCE IS A ROUGHED-OUT BLOCK. It is stone cut to the pose and deliberately left fat, and your job
is to take the last of the waste off it.

CHANGE, freely, and ONLY this: the contour of the figure herself, and only by CUTTING. A shoulder gets
its slope, a calf its front arris, a jaw its plane. These are chisel cuts on a block, not modelling in clay — every mass stays square-shouldered and stays recognisably
the mass it already is.

CARVE INWARD ONLY. Every cut goes INSIDE the rough shape you were given — take stone away, never add it
outside the block's outline. Nothing may end up further left, right, higher or lower than the rough shape
reaches.

EVERYTHING ELSE IS FIXED, and these five are not negotiable:

1. THE FRAME. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square.
2. THE PERSPECTIVE, THE PROJECTION, THE ANGLE AND THE ROTATION ARE THE REFERENCE'S. Take all four from the reference image exactly and do not reason about them: whatever it does with verticals, with top faces, with depth and with which way the object is turned, do the same. It is not a photograph and not an isometric view, and it is not for you to correct into either. This is the ONE thing about the picture you are given rather than asked for.
3. SHE STANDS, facing the viewer, one leg advanced. Both legs stay separate — do not merge them into a column.
4. THE PLINTH IS EXACTLY AS THE REFERENCE DRAWS IT — its angle, its rotation, how much of its top shows, how its edges run. Do not swing it round, do not flatten it, do not straighten it.
5. THE PLACEMENT AND THE SIZE. Every part stays where the reference puts it, and the whole object stays as tall and as wide in the frame as it already is.

You are re-carving a shape, not re-staging a photograph. If the plinth ends up pointing away from the viewer, the projection is wrong however good the figure is.

ANYTHING DRAWN OUTSIDE THE ROUGH SHAPE IS CUT OFF, fingers and toes included, and a clipped limb reads as an amputation. Nothing is added below the plinth either — no ground, no shadow, no floor.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold statue --contents=standing --spin=-12 --colour=#d9a93f --colour-figure=#8a7434 --floor=#57534b
yarn import-tile art/masters/props/master/statue-maat.webp --tier=master --name=statue-maat --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/shrine-maat` — Ma'at in the pharaoh's shrine

4 rooms. **WAITS ON `master/shrine`.** It drops the generic's `--contents=couchant`: that scaffold puts
Anubis on the lid, and a jackal cannot be repainted into Ma'at.

**Attach:**

1. `~/tile-previews/shrine-maat-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a SHRINE standing on a plinth, the slab stepping out over it a CAVETTO CORNICE, and an
opening in its front.

Standing in the opening is MA'AT: a slim figure in a long sheath dress, facing the viewer, with a single
tall straight OSTRICH FEATHER standing upright out of her wig — shaft dead vertical, vane splitting to a
soft point. The feather is her whole identity and it must clear the top of her head cleanly against the
dark of the opening.

The shrine is gilded — gold leaf over wood, a flat warm ochre-yellow — worn through to dark timber on the
cornice's steps, along the front lip and at the corners, which is where a shrine is handled. The plinth
is black granite with a gilded band. Inside, the back of the shrine is deep shade. Ma'at is pale creamy
ALABASTER against it, her dress unpainted, her collar and her feather gilded.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

THE PERSPECTIVE, THE PROJECTION, THE ANGLE AND THE ROTATION ARE THE REFERENCE'S. Take all four from the
reference image exactly and do not reason about them: whatever it does with verticals, with top faces,
with depth and with which way the object is turned, do the same. It is not a photograph and not an
isometric view, and it is not for you to correct into either.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold shrine --spin=18 --colour=#d9a93f --floor=#57534b
yarn import-tile art/masters/props/master/shrine-maat.webp --tier=master --name=shrine-maat --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/mask-sekhmet` — Sekhmet on the pharaoh's mask

3 rooms. **WAITS ON `master/mask`.** The mask scaffold is a human oval, so the lioness has to be carved
out of it inward — a broad flat muzzle and a mane filling the headdress, and nothing reaching past the
outline the reference gives.

**Attach:**

1. `~/tile-previews/mask-sekhmet-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, two units wide by one tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a funerary mask hanging on a wall. The rounded mass behind and above is the HEADDRESS; the
oval in front of it is the FACE; the two bars flanking the face are the headdress's LAPPETS hanging down
at the sides; the wide band at the bottom is the broad COLLAR the mask sits in.

IT IS SEKHMET, so the face is a LIONESS'S: a broad flat muzzle low in the oval, a wide short nose, small
round ears set at the top corners, and a MANE filling the headdress behind — ruffed, not striped. Carve
all of that INSIDE the outline the reference gives; nothing may reach past it. Above the mane sits a
plain flat SUN DISC.

The lioness's face is gold leaf — a flat warm ochre-yellow — with the muzzle and the eye rims inlaid in
dark blue lapis. The mane is a deeper red-gold, worked in short strokes so it reads as fur where a nemes
would read as stripes. The sun disc is a flat deep red, ringed by a fine gold line. The collar is banded
faience in blue-green, dark blue and gold.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine anywhere on it.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold mask --shear=0.5 --width=448 --height=224 --sun=0 --margin=1.2 --colour=#d9a93f
yarn import-tile art/masters/props/master/mask-sekhmet.webp --tier=master --name=mask-sekhmet --slot=wall \
  --filter=smooth --mask="$OBJ" --headroom=0.18
```

### `wizard/shrine-ra` — Ra's disc in the gods' window on the cosmos

3 rooms. **WAITS ON `wizard/shrine`.**

**Attach:**

1. `~/tile-previews/shrine-ra-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a SHRINE — a box standing on a plinth, the slab stepping out over it a CAVETTO CORNICE, and
the opening in its front standing open.

What is inside is the NIGHT SKY: a deep blue-black going back further than the shrine is deep, with pale
STARS scattered through it. Hanging in the middle of that night, touching nothing, is a single SUN DISC —
Ra's disc — a plain flat circle with a COBRA coiled once round it, its head raised at the disc's right
edge. The disc is a flat pale gold, a colour and not a shine, and the stars thin out around it.

Do not paint a back panel, a floor or a wall behind them. The disc hangs in depth.

The shrine itself is polished calcite, cool green-white, seamless and without a tool mark or a speck of
dust, LIT FROM WITHIN AND FROM BENEATH so it is palest along the cornice's lower step and round the
opening's rim. A band of star-field inlay runs along the plinth.

Any light in this is a flat pale colour. No glow, no bloom, no rays, no highlight.

THE PERSPECTIVE, THE PROJECTION, THE ANGLE AND THE ROTATION ARE THE REFERENCE'S. Take all four from the
reference image exactly and do not reason about them: whatever it does with verticals, with top faces,
with depth and with which way the object is turned, do the same. It is not a photograph and not an
isometric view, and it is not for you to correct into either.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold shrine --spin=-11 --colour=#8fd9bd --floor=#5a8074
yarn import-tile art/masters/props/wizard/shrine-ra.webp --tier=wizard --name=shrine-ra --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `wizard/statue-maat` — Ma'at in the gods' vault

3 rooms. **WAITS ON `wizard/statue`.**

**Attach:**

1. `~/tile-previews/statue-maat-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF.

The object: a standing statue of MA'AT, cut from one block of calcite. The slab at the bottom is the
PLINTH. The block across her hips is a long sheath DRESS to her ankles. The tapering block above her head
is her one attribute.

HER ONE MARK IS THE FEATHER: a single tall straight OSTRICH FEATHER standing upright out of her wig,
shaft dead vertical, vane splitting to a soft point. Carve it out of the tapering block the reference
gives you, and nothing else identifies her.

IT IS A CARVED OBJECT AND NOT A PERSON. Egyptian statuary is BLOCK-CARVED: flat planes, hard arrises, and
the figure never leaves the block. Her upper arms stay joined to her sides, the stone between her legs is
never cut through, nothing is undercut and nothing projects past the front edge of the plinth. No anatomy
is modelled.

Polished calcite, cool green-white, seamless and without a tool mark or a speck of dust. It is LIT FROM
WITHIN AND FROM BENEATH: the stone is faintly brighter at its lower edges and in the hollows, as though
the light comes up through it, and there is no shadow anywhere on the figure. The FEATHER is the palest
part of her, a flat pale green-white brighter than the stone it rises from. Her eye is a flat pale ring.
Star-field inlay runs round the plinth — small pale points in dark stone.

Any light in this is a flat pale colour. No glow, no bloom, no rays, no highlight.

THE REFERENCE IS A ROUGHED-OUT BLOCK. It is stone cut to the pose and deliberately left fat, and your job
is to take the last of the waste off it.

CHANGE, freely, and ONLY this: the contour of the figure herself, and only by CUTTING. A shoulder gets
its slope, a calf its front arris, a jaw its plane. These are chisel cuts on a block, not modelling in clay — every mass stays square-shouldered and stays recognisably
the mass it already is.

CARVE INWARD ONLY. Every cut goes INSIDE the rough shape you were given — take stone away, never add it
outside the block's outline. Nothing may end up further left, right, higher or lower than the rough shape
reaches.

EVERYTHING ELSE IS FIXED, and these five are not negotiable:

1. THE FRAME. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square.
2. THE PERSPECTIVE, THE PROJECTION, THE ANGLE AND THE ROTATION ARE THE REFERENCE'S. Take all four from the reference image exactly and do not reason about them: whatever it does with verticals, with top faces, with depth and with which way the object is turned, do the same. It is not a photograph and not an isometric view, and it is not for you to correct into either. This is the ONE thing about the picture you are given rather than asked for.
3. SHE STANDS, facing the viewer, one leg advanced. Both legs stay separate — do not merge them into a column.
4. THE PLINTH IS EXACTLY AS THE REFERENCE DRAWS IT — its angle, its rotation, how much of its top shows, how its edges run. Do not swing it round, do not flatten it, do not straighten it.
5. THE PLACEMENT AND THE SIZE. Every part stays where the reference puts it, and the whole object stays as tall and as wide in the frame as it already is.

You are re-carving a shape, not re-staging a photograph. If the plinth ends up pointing away from the viewer, the projection is wrong however good the figure is.

ANYTHING DRAWN OUTSIDE THE ROUGH SHAPE IS CUT OFF, fingers and toes included, and a clipped limb reads as an amputation. Nothing is added below the plinth either — no ground, no shadow, no floor.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold statue --contents=standing --spin=5 --colour=#8fd9bd --colour-figure=#7fa596 --floor=#5a8074
yarn import-tile art/masters/props/wizard/statue-maat.webp --tier=wizard --name=statue-maat --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `wizard/shrine-maat` — Ma'at's feather in the gods' shrine

2 rooms. **WAITS ON `wizard/shrine`.** Same object as `wizard/shrine-ra` with the other god's mark in
the opening, so roll them together.

**Attach:**

1. `~/tile-previews/shrine-maat-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a SHRINE — a box standing on a plinth, the slab stepping out over it a CAVETTO CORNICE, and
the opening in its front standing open.

What is inside is the NIGHT SKY: a deep blue-black going back further than the shrine is deep, with pale
STARS scattered through it. Standing in the middle of that night, touching nothing, is a single tall
OSTRICH FEATHER — Ma'at's feather — upright, shaft dead vertical, vane splitting to a soft point. It is a
flat pale green-white against the dark, a colour and not a glow, and the stars thin out around it.

Do not paint a back panel, a floor or a wall behind them. The feather stands in depth.

The shrine itself is polished calcite, cool green-white, seamless and without a tool mark or a speck of
dust, LIT FROM WITHIN AND FROM BENEATH so it is palest along the cornice's lower step and round the
opening's rim. A band of star-field inlay runs along the plinth.

Any light in this is a flat pale colour. No glow, no bloom, no rays, no highlight.

THE PERSPECTIVE, THE PROJECTION, THE ANGLE AND THE ROTATION ARE THE REFERENCE'S. Take all four from the
reference image exactly and do not reason about them: whatever it does with verticals, with top faces,
with depth and with which way the object is turned, do the same. It is not a photograph and not an
isometric view, and it is not for you to correct into either.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold shrine --spin=-11 --colour=#8fd9bd --floor=#5a8074
yarn import-tile art/masters/props/wizard/shrine-maat.webp --tier=wizard --name=shrine-maat --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/mask-horus` — Horus on the pharaoh's mask

1 room. **WAITS ON `master/mask`.**

**Attach:**

1. `~/tile-previews/mask-horus-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, two units wide by one tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a funerary mask hanging on a wall. The rounded mass behind and above is the HEADDRESS; the
oval in front of it is the FACE; the two bars flanking the face are the headdress's LAPPETS hanging down
at the sides; the wide band at the bottom is the broad COLLAR the mask sits in.

IT IS HORUS, so the face is a FALCON'S: a short hooked BEAK low in the oval, a smooth domed skull, and a
dark stripe running back and down from each eye — the falcon's mark, and the thing that says bird rather
than man at any size. Carve it INSIDE the outline the reference gives; nothing may reach past it. Above
the headdress sits the DOUBLE CROWN — a tall white cone standing inside a red one that flares behind it.

The falcon's head is gold leaf — a flat warm ochre-yellow — with the beak and eye stripe in dark blue
lapis and the eye rimmed the same. The headdress and lappets are striped in gold and deep lapis blue,
narrow and even. The double crown is flat unpainted white inside flat deep red, no shading in either. The
collar is banded faience in blue-green, dark blue and gold.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine anywhere on it.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold mask --shear=0.5 --width=448 --height=224 --sun=0 --margin=1.2 --colour=#d9a93f
yarn import-tile art/masters/props/master/mask-horus.webp --tier=master --name=mask-horus --slot=wall \
  --filter=smooth --mask="$OBJ" --headroom=0.18
```

### `master/shrine-sekhmet` — Sekhmet in the pharaoh's shrine

1 room. **WAITS ON `master/shrine`.** Drops `--contents=couchant` for the same reason `master/shrine-maat`
does.

**Attach:**

1. `~/tile-previews/shrine-sekhmet-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a SHRINE standing on a plinth, the slab stepping out over it a CAVETTO CORNICE, and an
opening in its front.

Standing in the opening is SEKHMET: a figure in a long sheath dress with a LIONESS'S HEAD — a broad flat
muzzle, a wide short nose, small round ears and a ruffed mane at the shoulders. A plain flat SUN DISC
sits on top of her head. She is a lioness and not a cat: the mane is the difference and it must show.

The shrine is gilded — gold leaf over wood, a flat warm ochre-yellow — worn through to dark timber on the
cornice's steps, along the front lip and at the corners. The plinth is black granite with a gilded band.
Inside, the back of the shrine is deep shade. Sekhmet is dark polished granite against it, her dress
unpainted, her sun disc a flat deep red ringed with gold and her collar gilded.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

THE PERSPECTIVE, THE PROJECTION, THE ANGLE AND THE ROTATION ARE THE REFERENCE'S. Take all four from the
reference image exactly and do not reason about them: whatever it does with verticals, with top faces,
with depth and with which way the object is turned, do the same. It is not a photograph and not an
isometric view, and it is not for you to correct into either.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold shrine --spin=18 --colour=#d9a93f --floor=#57534b
yarn import-tile art/masters/props/master/shrine-sekhmet.webp --tier=master --name=shrine-sekhmet --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `wizard/statue-ra` — Ra in the gods' vault

1 room. **WAITS ON `wizard/statue`.** That entry already asks for Ra-Horakhty, falcon-headed with a sun
disc, so this file is very nearly the same painting — it exists because the resolver reads a filename and
the generic has to stay generic for the rooms no patron reaches. Roll it from the same prompt once
`wizard/statue` has landed.

**Attach:**

1. `~/tile-previews/statue-ra-wizard.png` — the scaffold
2. `~/tile-previews/wizard-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF.

The object: a standing statue of RA, falcon-headed, cut from one block of calcite. The slab at the bottom
is the PLINTH. The block across his hips is a KILT. The tapering block above his head is the SUN DISC he
wears — carve it round, and sit it on the crown of his skull rather than floating over it.

HIS HEAD IS A FALCON'S: a short hooked beak, a smooth domed skull, no muzzle, and a dark stripe running
back and down from the eye.

IT IS A CARVED OBJECT AND NOT A CREATURE. Egyptian statuary is BLOCK-CARVED: flat planes, hard arrises,
and the figure never leaves the block. His upper arms stay joined to his sides, the stone between his
advanced leg and the block behind it is never cut through, nothing is undercut and nothing projects past
the front edge of the plinth. No anatomy is modelled.

Polished calcite, cool green-white, seamless and without a tool mark or a speck of dust, LIT FROM WITHIN
AND FROM BENEATH so the stone is faintly brighter at its lower edges and in the hollows, with no shadow
anywhere on the figure. The SUN DISC is a flat pale gold, a colour and not a shine, with a COBRA coiled
once round it. His eye is a flat pale ring. Star-field inlay runs round the plinth.

Any light in this is a flat pale colour. No glow, no bloom, no rays, no highlight.

THE REFERENCE IS A ROUGHED-OUT BLOCK. It is stone cut to the pose and deliberately left fat, and your job
is to take the last of the waste off it.

CHANGE, freely, and ONLY this: the contour of the figure himself, and only by CUTTING. A shoulder gets
its slope, a calf its front arris, the beak its hook. These are chisel cuts on a block, not modelling in clay — every mass stays square-shouldered and stays recognisably
the mass it already is.

CARVE INWARD ONLY. Every cut goes INSIDE the rough shape you were given — take stone away, never add it
outside the block's outline. Nothing may end up further left, right, higher or lower than the rough shape
reaches.

EVERYTHING ELSE IS FIXED, and these five are not negotiable:

1. THE FRAME. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square.
2. THE PERSPECTIVE, THE PROJECTION, THE ANGLE AND THE ROTATION ARE THE REFERENCE'S. Take all four from the reference image exactly and do not reason about them: whatever it does with verticals, with top faces, with depth and with which way the object is turned, do the same. It is not a photograph and not an isometric view, and it is not for you to correct into either. This is the ONE thing about the picture you are given rather than asked for.
3. HE STANDS, facing the viewer, one leg advanced. Both legs stay separate — do not merge them into a column.
4. THE PLINTH IS EXACTLY AS THE REFERENCE DRAWS IT — its angle, its rotation, how much of its top shows, how its edges run. Do not swing it round, do not flatten it, do not straighten it.
5. THE PLACEMENT AND THE SIZE. Every part stays where the reference puts it, and the whole object stays as tall and as wide in the frame as it already is.

You are re-carving a shape, not re-staging a photograph. If the plinth ends up pointing away from the viewer, the projection is wrong however good the figure is.

ANYTHING DRAWN OUTSIDE THE ROUGH SHAPE IS CUT OFF, fingers and toes included, and a clipped limb reads as an amputation. Nothing is added below the plinth either — no ground, no shadow, no floor.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout. The gods' vault: polished calcite lit from beneath, star-field inlay, seamless stone with no tool marks and no dust at all. Cool green-white, and any light in it is a flat pale colour, never a glow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold statue --contents=standing --spin=5 --colour=#8fd9bd --colour-figure=#7fa596 --floor=#5a8074
yarn import-tile art/masters/props/wizard/statue-ra.webp --tier=wizard --name=statue-ra --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/shrine-osiris` — Osiris in the pharaoh's shrine

25 rooms, and the largest of the pairings the shrine rooms created. **WAITS ON `master/shrine`.** Drops
the generic's `--contents=couchant` for the reason `master/shrine-maat` does: that scaffold puts Anubis
on the lid, and a jackal cannot be repainted into Osiris.

**Attach:**

1. `~/tile-previews/shrine-osiris-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a SHRINE standing on a plinth, the slab stepping out over it a CAVETTO CORNICE, and an
opening in its front.

Standing in the opening is OSIRIS: a mummiform figure, wrapped straight from the shoulders down so he
has no separate legs, with a tall smooth white ATEF CROWN on his head and a narrow plume standing
against it on each side. A CROOK and a FLAIL are crossed on his chest as two short staffs. His face and
hands are a flat dull green, which is how Osiris is finished and the one thing that names him.

The shrine is gilded — gold leaf over wood, a flat warm ochre-yellow — worn through to dark timber on
the cornice's steps, along the front lip and at the corners, which is where a shrine is handled. The
plinth is black granite with a gilded band. Inside, the back of the shrine is deep shade, and Osiris
stands against it wrapped in unbleached linen with his crown unpainted white.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold shrine --spin=18 --colour=#d9a93f --floor=#57534b
yarn import-tile art/masters/props/master/shrine-osiris.webp --tier=master --name=shrine-osiris --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/statue-sekhmet` — Sekhmet in the pharaoh's tomb

1 room. **WAITS ON `master/statue`.**

**Attach:**

1. `~/tile-previews/statue-sekhmet-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF.

The object: a standing statue of SEKHMET, cut from one block of black granite. The slab at the bottom is
the PLINTH. The block across her hips is a long sheath DRESS to her ankles. The tapering block above her
shoulders is her head and what she wears on it.

HER HEAD IS A LIONESS'S: a broad flat muzzle, a wide short nose, small round ears set at the top corners
and a ruffed MANE at the shoulders. She is a lioness and not a cat — the mane is the difference and it
must show. A plain flat SUN DISC sits on top of her head.

IT IS A CARVED OBJECT AND NOT A CREATURE. Egyptian statuary is BLOCK-CARVED: flat planes, hard arrises,
and the figure never leaves the block. Her upper arms stay joined to her sides, the stone between her
legs is never cut through, nothing is undercut and nothing projects past the front edge of the plinth.
No anatomy is modelled and no highlight sits on a shoulder.

Black granite, close-grained and dressed smooth. GILDED in three places only: the sun disc, the broad
collar at her throat and the band round the plinth, all a flat warm ochre-yellow worn through to the
stone along their lower edges. Her face, mane, arms and dress are bare polished granite. The disc is a
flat deep red inside its gold ring.

THE REFERENCE IS A ROUGHED-OUT BLOCK. It is stone cut to the pose and deliberately left fat, and your job
is to take the last of the waste off it.

CHANGE, freely, and ONLY this: the contour of the figure herself, and only by CUTTING. A shoulder gets
its slope, a calf its front arris, the muzzle its plane. These are chisel cuts on a block, not modelling
in clay — every mass stays square-shouldered and stays recognisably the mass it already is.

CARVE INWARD ONLY. Every cut goes INSIDE the rough shape you were given — take stone away, never add it
outside the block's outline. Nothing may end up further left, right, higher or lower than the rough shape
reaches.

EVERYTHING ELSE IS FIXED, and these five are not negotiable:

1. THE FRAME. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square.
2. THE PERSPECTIVE, THE PROJECTION, THE ANGLE AND THE ROTATION ARE THE REFERENCE'S. Take all four from the reference image exactly and do not reason about them: whatever it does with verticals, with top faces, with depth and with which way the object is turned, do the same. It is not a photograph and not an isometric view, and it is not for you to correct into either. This is the ONE thing about the picture you are given rather than asked for.

3. SHE STANDS, facing the viewer, one leg advanced. Both legs stay separate — do not merge them into a column.
4. THE PLINTH IS EXACTLY AS THE REFERENCE DRAWS IT — its angle, its rotation, how much of its top shows, how its edges run. Do not swing it round, do not flatten it, do not straighten it.

5. THE PLACEMENT AND THE SIZE. Every part stays where the reference puts it, and the whole object stays as tall and as wide in the frame as it already is.

You are re-carving a shape, not re-staging a photograph. If the plinth ends up pointing away from the viewer, the projection is wrong however good the figure is.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold statue --contents=standing --spin=-12 --colour=#d9a93f --colour-figure=#8a7434 --floor=#57534b
yarn import-tile art/masters/props/master/statue-sekhmet.webp --tier=master --name=statue-sekhmet --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/statue-horus` — Horus in the pharaoh's tomb

1 room. **WAITS ON `master/statue`.** Same object as `master/statue-sekhmet` with the other god's head,
so roll them together.

**Attach:**

1. `~/tile-previews/statue-horus-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF.

The object: a standing statue of HORUS, cut from one block of black granite. The slab at the bottom is
the PLINTH. The block across his hips is a KILT. The tapering block above his shoulders is his head and
the crown on it.

HIS HEAD IS A FALCON'S: a short hooked BEAK low in the mass, a smooth domed skull, no muzzle, and a dark
stripe running back and down from the eye — the falcon's mark, and what says bird rather than man at any
size. Above it sits the DOUBLE CROWN, a tall cone standing inside a second one that flares behind it.

IT IS A CARVED OBJECT AND NOT A CREATURE. Egyptian statuary is BLOCK-CARVED: flat planes, hard arrises,
and the figure never leaves the block. His upper arms stay joined to his sides, the stone between his
advanced leg and the block behind it is never cut through, nothing is undercut and nothing projects past
the front edge of the plinth. No anatomy is modelled and no highlight sits on a shoulder.

Black granite, close-grained and dressed smooth. The beak and the eye stripe are inlaid in dark blue
lapis. GILDED in three places only: the crown, the broad collar at his throat and the band round the
plinth, a flat warm ochre-yellow worn through to the stone along their lower edges. The crown's inner
cone is flat unpainted white and the flare behind it flat deep red, no shading in either.

THE REFERENCE IS A ROUGHED-OUT BLOCK. It is stone cut to the pose and deliberately left fat, and your job
is to take the last of the waste off it.

CHANGE, freely, and ONLY this: the contour of the figure himself, and only by CUTTING. A shoulder gets
its slope, a calf its front arris, the beak its hook. These are chisel cuts on a block, not modelling in
clay — every mass stays square-shouldered and stays recognisably the mass it already is.

CARVE INWARD ONLY. Every cut goes INSIDE the rough shape you were given — take stone away, never add it
outside the block's outline. Nothing may end up further left, right, higher or lower than the rough shape
reaches.

EVERYTHING ELSE IS FIXED, and these five are not negotiable:

1. THE FRAME. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square.
2. THE PERSPECTIVE, THE PROJECTION, THE ANGLE AND THE ROTATION ARE THE REFERENCE'S. Take all four from the reference image exactly and do not reason about them: whatever it does with verticals, with top faces, with depth and with which way the object is turned, do the same. It is not a photograph and not an isometric view, and it is not for you to correct into either. This is the ONE thing about the picture you are given rather than asked for.

3. HE STANDS, facing the viewer, one leg advanced. Both legs stay separate — do not merge them into a column.
4. THE PLINTH IS EXACTLY AS THE REFERENCE DRAWS IT — its angle, its rotation, how much of its top shows, how its edges run. Do not swing it round, do not flatten it, do not straighten it.

5. THE PLACEMENT AND THE SIZE. Every part stays where the reference puts it, and the whole object stays as tall and as wide in the frame as it already is.

You are re-carving a shape, not re-staging a photograph. If the plinth ends up pointing away from the viewer, the projection is wrong however good the figure is.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold statue --contents=standing --spin=-12 --colour=#d9a93f --colour-figure=#8a7434 --floor=#57534b
yarn import-tile art/masters/props/master/statue-horus.webp --tier=master --name=statue-horus --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

---

## Mechanism styles — light and bone

The lever, torch, plate, gate, drop, pipe hole and narrow passage are shared art in `tiles/default/`, painted
mid-dark, and on a dark floor they vanish: through the renderer's night the cave floor reads L\* 27, master's
25 and wizard's 17, and the default pieces seat at L\* 20–30 — `yarn tsx scripts/mechanismColour.ts` has wizard's
lever 8.7 L\* off its floor with 2% of its paint reading, and the cave's lever, torch, plate and gate at 0%. The
thin shapes (the lever's shaft, the torch's post, the side-on gate) barely read on any floor. A style repaints
the pieces for the floors that use it (`MECHANISM_STYLE` in `src/app/SiteMap/mechanismStyle.ts`, chain and folders
in `tile-art-brief.md`): master and wizard draw `light`, the cave `light/bone`, the rest `default`.

**A style variant is the SAME object with the SAME silhouette.** The player learned these pieces once and must
not learn them again; only value and material change. So every entry here is an EDIT of the default piece's own
painted master, on its own canvas, and imports with the default piece's own masks, seats and scales — the
`art/rebuild.sh` lines, with `--tier=mechanism/light` (or `mechanism/light/bone`) so `import-tile` writes
`src/assets/tiles/mechanism/<style>/<name>.png`, the folder the style chain reads.

- **`light`** — the same pieces in light values, with catch-lights, to read on the DARK floors: master's gold
  galleries and wizard's nebula. Every default piece is a candidate; the sequence tile is not here because the
  review found it reads.
- **`light/bone`** — the cave paints only two things: the lever in weathered bone and ivory, and a bone-coloured
  pillar as the torch to light. Everything else in the cave falls back to `light`.

**The value target, for every entry.** At least 25 L\* off the floor it serves after the night (`MIN_STEP`) —
not on the mean alone but over most of its paint, since a mean can pass on a piece whose thin parts vanish.
And BOTH ways at once: a dark contact shadow where it meets the floor, so it seats, and a light catch-light
along its upper-left edges, so it reads against the dark. Master is the binding floor of the two `light` serves
(25 against 17), which is why the `light` entries attach it. Thicker silhouettes only where the default is
thin — the lever's shaft, the torch's post, the side-on gate — and then the same object, a little heavier.

**`--land` cannot measure these yet.** It grades against a rank, and `mechanism/light` is none, so it imports
and says "No rank to measure it against — look at it". Measure the master by hand against each floor it serves
(`yarn tile-stats <master> --tier=master --slot=prop`, again with `--tier=wizard`, and `--tier=cave` for bone),
and look at it on the review sheet (Storybook `app-topology-on-every-floor--sheet`). `mechanismColour.ts` reads
`tiles/default/` only, so it does not see a landed style either.

**The keys are `light/<name>` and `bone/<name>`** because `yarn repaint` reads a key as one `tier/name` pair;
the Import line is what names the real folder.

### `light/plate` — the pressure plate, raised, in light values

The three plate looks swap on one cell, so they are one paint chain as the default's are: `plate`, then
`plateDown` as an edit of it, then `plateStone` as an edit of that. **The limestone block in `plateStone` must
stay the palest thing on the plate**, so the slab goes light but stops a clear step short of it.

**Attach:**

1. `art/masters/props/default/plate.webp` — the piece itself, to edit: shape, silhouette, camera
2. `art/masters/surfaces/master-floor.webp` — the dark floor it must read on, for value only

```
FRAME: portrait, two units wide by three tall, exactly as the first reference. Do not re-compose it into a square. Paint over the first reference image itself.

THE FIRST ATTACHED IMAGE IS THE PIECE, already painted: a pressure plate — a square SLAB raised a little above a stone KERB that frames it. Same object, same silhouette, same camera. Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Repaint value and light only.

THE SECOND ATTACHED IMAGE IS THE FLOOR IT STANDS ON, a dark polished stone. Take ONLY its darkness, as the value the piece must stand out against. Nothing of that floor appears in the picture.

THE CHANGE: paint the plate LIGHT, so it stands out clearly on that dark floor. The kerb becomes pale limestone, #cfc3a8, its top edges catching a pale cream catch-light and a dark joint line, #2a2622, where it meets the ground. The slab becomes a mid-light polished bronze, #b39a68 — clearly lighter than the floor, but a clear step darker than the kerb's catch-light, so a pale stone set on it later would still stand out. A thin catch-light along the slab's upper-left edge, and a dark shadow line under its near edge where it stands proud of the kerb.

Matte paint, soft brush texture, no outlines: the catch-lights are lighter paint, not gloss, not shine, not a glow.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) everywhere outside the piece, exactly where it is in the reference. No floor, no gradient, no shadow on the magenta.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold plate --drop=limestone --colour=#a7b2be --floor=#8d98a5 --colour-deep=#5f6b77
yarn import-tile art/masters/props/mechanism/light/plate.webp --tier=mechanism/light --name=plate --slot=prop \
  --filter=smooth --seat="$SHADOW"
```

Cut unmasked with the default's flags: the painted kerb is larger than the scaffold's footprint.

### `light/plateDown` — the pressure plate, sunk, in light values

**WAITS ON `light/plate`.**

**Attach:**

1. `art/masters/props/mechanism/light/plate.webp` — the light plate, to edit
2. `art/masters/props/default/plateDown.webp` — the default sunk plate: what changes, and only that

```
FRAME: portrait, two units wide by three tall, exactly as the first reference. Do not re-compose it into a square. Paint over the first reference image itself.

THE FIRST ATTACHED IMAGE IS A PRESSURE PLATE, raised, already painted. Keep every edge, every proportion and every silhouette exactly as in the reference image — the kerb and everything outside the slab the same paint, nothing moved, resized, added or removed.

THE SECOND ATTACHED IMAGE IS THE SAME PLATE PRESSED DOWN. Make the one change it shows: the slab is sunk level with its kerb, so the shadow line under its near edge is gone and a thin dark gap runs round it inside the kerb instead. The slab keeps its colour and its catch-light.

Matte paint, soft brush texture, no outlines, no gloss.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) everywhere outside the piece. No floor, no gradient, no shadow on the magenta.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold plate --drop=limestone --colour=#a7b2be --floor=#8d98a5 --colour-deep=#5f6b77
yarn import-tile art/masters/props/mechanism/light/plateDown.webp --tier=mechanism/light --name=plateDown --slot=prop \
  --filter=smooth --seat="$SHADOW"
```

### `light/plateStone` — the sunk plate with the stone on it, in light values

**WAITS ON `light/plateDown`.**

**Attach:**

1. `art/masters/props/mechanism/light/plateDown.webp` — the light sunk plate, to edit
2. `art/masters/props/default/plateStone.webp` — the default plate with its stone: the stone to add

```
FRAME: portrait, two units wide by three tall, exactly as the first reference. Do not re-compose it into a square. Paint over the first reference image itself.

THE FIRST ATTACHED IMAGE IS A PRESSURE PLATE, sunk, already painted. Keep every edge, every proportion and every silhouette exactly as in the reference image — the same paint, nothing moved, resized, added or removed.

THE SECOND ATTACHED IMAGE SHOWS A LIMESTONE BLOCK resting on the same plate. Add that block, the same shape, the same size, the same place. It is the palest thing on the plate: cream limestone #ece3cf, a catch-light on its top face, and a DARK contact shadow, #2a2622, tight under it where it rests on the slab, so it reads against the slab's own light bronze.

Matte paint, soft brush texture, no outlines, no gloss.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) everywhere outside the piece. No floor, no gradient, no shadow on the magenta.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold plate --drop=limestone --colour=#a7b2be --floor=#8d98a5 --colour-deep=#5f6b77
yarn import-tile art/masters/props/mechanism/light/plateStone.webp --tier=mechanism/light --name=plateStone --slot=prop \
  --filter=smooth --seat="$SHADOW"
```

### `light/gate` — the gate, shut, face on, in light values

**THE GATE HAS NO PAINTED MASTER.** The default four are the Blender render imported as it stands
(`art/rebuild.sh`, "the ward gate"), so these four paint over a fresh render of the same scaffold — the same
object by construction. Render each attachment first:

**Prepare:** `yarn render-prop --primitive=gate --contents=shut --colour=#cbbd9c --floor=#57534b --out="$HOME/tile-previews/gate-light.png"` — and `--contents=open`, `shut-side`, `open-side` into `gate-open-light.png`, `gate-side-light.png`, `gate-open-side-light.png` for the three after it.

**Attach:**

1. `~/tile-previews/gate-light.png` — the scaffold: the gate's own geometry, the same object as the default
2. `art/masters/surfaces/master-floor.webp` — the dark floor it must read on, for value only

```
FRAME: portrait, two units wide by three tall, exactly as the first reference. Do not re-compose it into a square. Paint over the first reference image itself.

THE FIRST ATTACHED IMAGE IS THE PIECE'S SHAPE: a gate in a doorway — two stone JAMBS, a LINTEL across their tops, and between them a GRILLE of upright bars on cross-rails, shut. Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material, value and light.

THE SECOND ATTACHED IMAGE IS THE FLOOR IT STANDS ON, a dark polished stone. Take ONLY its darkness, as the value the piece must stand out against. Nothing of that floor appears in the picture.

THE PAINT: LIGHT values, so it stands out clearly on that dark floor. The jambs and the lintel are pale limestone, #cfc3a8, their top faces and upper-left edges catching a pale cream catch-light, dressed blocks with fine joints. The grille is pale bronze, #c9ad72, each bar with a thin catch-light down its left edge and a darker right edge that is still clearly lighter than the floor; the gaps between the bars stay open. A narrow dark band, #2a2622, where the jambs meet the ground.

Matte paint, soft brush texture, no outlines: the catch-lights are lighter paint, not gloss, not shine, not a glow.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) everywhere outside the gate, between its bars included. No floor, no gradient, no shadow on the magenta.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold gate --contents=shut
yarn import-tile art/masters/props/mechanism/light/gate.webp --tier=mechanism/light --name=gate --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `light/gate-side` — the gate, shut, side on, in light values, its bars heavier

**Attach:**

1. `~/tile-previews/gate-side-light.png` — the scaffold: the same gate in a wall running up the page
2. `art/masters/surfaces/master-floor.webp` — the dark floor it must read on, for value only

```
FRAME: portrait, two units wide by three tall, exactly as the first reference. Do not re-compose it into a square. Paint over the first reference image itself.

THE FIRST ATTACHED IMAGE IS THE PIECE'S SHAPE: a gate seen side on, in a wall that runs away from you — a stone PIER behind, a stone PIER in front, and between them the GRILLE seen edge on, a thin line of bars. Keep every edge, every proportion and every silhouette exactly as in the reference image, except the one change of shape below — do not move, resize, straighten, add, remove or restyle any other part of it, and do not change the angle it stands at. Paint only material, value and light, with ONE change of shape below.

THE SECOND ATTACHED IMAGE IS THE FLOOR IT STANDS ON, a dark polished stone. Take ONLY its darkness, as the value the piece must stand out against. Nothing of that floor appears in the picture.

THE ONE CHANGE OF SHAPE: the grille seen edge on is too thin to read. Paint it about half again as thick, in the same place between the same two piers. The piers keep their size.

THE PAINT: LIGHT values, so it stands out clearly on that dark floor. The piers are pale limestone, #cfc3a8, top faces and upper-left edges catching a pale cream catch-light. The grille is pale bronze, #c9ad72, a catch-light along its top. A narrow dark band, #2a2622, where the piers meet the ground.

Matte paint, soft brush texture, no outlines: the catch-lights are lighter paint, not gloss, not shine, not a glow.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) everywhere outside the gate. No floor, no gradient, no shadow on the magenta.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold gate --contents=shut-side
yarn import-tile art/masters/props/mechanism/light/gate-side.webp --tier=mechanism/light --name=gate-side --slot=prop \
  --filter=smooth --mask="$OBJ" --mask-grow=40 --seat="$SHADOW"
```

### `light/gate-open` — the gate, open, face on, in light values

**Attach:**

1. `~/tile-previews/gate-open-light.png` — the scaffold: the same gate, its grille sunk into the threshold
2. `art/masters/surfaces/master-floor.webp` — the dark floor it must read on, for value only

```
FRAME: portrait, two units wide by three tall, exactly as the first reference. Do not re-compose it into a square. Paint over the first reference image itself.

THE FIRST ATTACHED IMAGE IS THE PIECE'S SHAPE: an opened gate — the grille has sunk into the floor and only its top BAR lies flush in the threshold, a long thin bar across the doorway. Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material, value and light.

THE SECOND ATTACHED IMAGE IS THE FLOOR IT LIES IN, a dark polished stone. Take ONLY its darkness, as the value the piece must stand out against. Nothing of that floor appears in the picture.

THE PAINT: the bar is pale bronze, #c9ad72, with a pale catch-light along its top face and a thin dark slot line, #2a2622, round it where it lies in the floor.

Matte paint, soft brush texture, no outlines: the catch-lights are lighter paint, not gloss, not shine, not a glow.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) everywhere outside the bar. No floor, no gradient, no shadow on the magenta.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold gate --contents=open
yarn import-tile art/masters/props/mechanism/light/gate-open.webp --tier=mechanism/light --name=gate-open --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `light/gate-open-side` — the gate, open, side on, in light values

**Attach:**

1. `~/tile-previews/gate-open-side-light.png` — the scaffold: the sunk bar aimed into depth
2. `art/masters/surfaces/master-floor.webp` — the dark floor it must read on, for value only

```
FRAME: portrait, two units wide by three tall, exactly as the first reference. Do not re-compose it into a square. Paint over the first reference image itself.

THE FIRST ATTACHED IMAGE IS THE PIECE'S SHAPE: an opened gate seen side on — only the grille's top BAR, lying flush in the floor, running away from you. Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material, value and light.

THE SECOND ATTACHED IMAGE IS THE FLOOR IT LIES IN, a dark polished stone. Take ONLY its darkness, as the value the piece must stand out against. Nothing of that floor appears in the picture.

THE PAINT: the bar is pale bronze, #c9ad72, with a pale catch-light along its top face and a thin dark slot line, #2a2622, round it where it lies in the floor.

Matte paint, soft brush texture, no outlines: the catch-lights are lighter paint, not gloss, not shine, not a glow.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) everywhere outside the bar. No floor, no gradient, no shadow on the magenta.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold gate --contents=open-side
yarn import-tile art/masters/props/mechanism/light/gate-open-side.webp --tier=mechanism/light --name=gate-open-side --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW" --scale=0.43
```

### `light/dropEast` — the one-way drop, riding east, in light values

The three drops are each their own painting, as the defaults are. Every flag is the default's: the edit keeps
the master's canvas, and `--tight` is master pixels to a map unit.

**Attach:**

1. `art/masters/props/default/dropEast.webp` — the piece itself, to edit: shape, silhouette, camera
2. `art/masters/surfaces/master-floor.webp` — the dark floor it must read on, for value only

```
FRAME: portrait, two units wide by three tall, exactly as the first reference. Do not re-compose it into a square. Paint over the first reference image itself.

THE FIRST ATTACHED IMAGE IS THE PIECE, already painted: a one-way drop — a broken PIT in the paving, a flight of STEPS up onto a block at one lip, a tall POST there and a short POST at the far lip, a taut ROPE run between them, loose blocks round the edge. Same object, same silhouette, same camera. Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Repaint value and light only.

THE SECOND ATTACHED IMAGE IS THE FLOOR IT IS CUT IN, a dark polished stone. Take ONLY its darkness, as the value the piece must stand out against. Nothing of that floor appears in the picture.

THE CHANGE: paint the stone LIGHT, so the drop stands out clearly on that dark floor. The paving round the pit, the steps, the block and the loose blocks become pale limestone, #cfc3a8, each top face and upper-left edge catching a pale cream catch-light and each block's underside a darker tan that is still clearly lighter than the floor. The posts are pale bleached wood, #c9b38a; the rope is pale hemp, #e0d2ae, the lightest line in the picture. The pit itself STAYS BLACK — the dark opening is what makes it a drop.

Matte paint, soft brush texture, no outlines: the catch-lights are lighter paint, not gloss, not shine, not a glow.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) everywhere outside the piece, exactly where it is in the reference. No gradient, no shadow on the magenta.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold pit --contents=drop --colour=#a7b2be --floor=#8d98a5 --colour-deep=#5f6b77
yarn import-tile art/masters/props/mechanism/light/dropEast.webp --tier=mechanism/light --name=dropEast --slot=prop --crop-below=1513 --tight=9.464 \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `light/dropNorth` — the one-way drop, riding north, in light values

**Attach:**

1. `art/masters/props/default/dropNorth.webp` — the piece itself, to edit: shape, silhouette, camera
2. `art/masters/surfaces/master-floor.webp` — the dark floor it must read on, for value only

```
FRAME: portrait, two units wide by three tall, exactly as the first reference. Do not re-compose it into a square. Paint over the first reference image itself.

THE FIRST ATTACHED IMAGE IS THE PIECE, already painted: a one-way drop seen down its length — a broken PIT across the passage, a flight of STEPS up onto a block, a tall POST and a short POST with a taut ROPE run between them, loose blocks round the edge. Same object, same silhouette, same camera. Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Repaint value and light only.

THE SECOND ATTACHED IMAGE IS THE FLOOR IT IS CUT IN, a dark polished stone. Take ONLY its darkness, as the value the piece must stand out against. Nothing of that floor appears in the picture.

THE CHANGE: paint the stone LIGHT, so the drop stands out clearly on that dark floor. The paving, the steps, the block and the loose blocks become pale limestone, #cfc3a8, each top face and upper-left edge catching a pale cream catch-light and each block's underside a darker tan that is still clearly lighter than the floor. The posts are pale bleached wood, #c9b38a; the rope is pale hemp, #e0d2ae, the lightest line in the picture. The pit itself STAYS BLACK — the dark opening is what makes it a drop.

Matte paint, soft brush texture, no outlines: the catch-lights are lighter paint, not gloss, not shine, not a glow.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) everywhere outside the piece, exactly where it is in the reference. No gradient, no shadow on the magenta.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold pit --contents=dropNorth --colour=#a7b2be --floor=#8d98a5 --colour-deep=#5f6b77
yarn import-tile art/masters/props/mechanism/light/dropNorth.webp --tier=mechanism/light --name=dropNorth --slot=prop --tight=15.375 \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `light/dropSouth` — the one-way drop, riding south, in light values

Cut by the chroma key alone, as the default is: its master was stretched by hand after painting, so the
render's mask no longer fits it. The edit keeps the stretch.

**Attach:**

1. `art/masters/props/default/dropSouth.webp` — the piece itself, to edit: shape, silhouette, camera
2. `art/masters/surfaces/master-floor.webp` — the dark floor it must read on, for value only

```
FRAME: portrait, two units wide by three tall, exactly as the first reference. Do not re-compose it into a square. Paint over the first reference image itself.

THE FIRST ATTACHED IMAGE IS THE PIECE, already painted: a one-way drop seen down its length — a flight of STEPS and a wall of blocks at the far lip, a long black PIT, a tall POST and a short POST with a taut ROPE run between them, loose blocks at the near edge. Same object, same silhouette, same camera. Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Repaint value and light only.

THE SECOND ATTACHED IMAGE IS THE FLOOR IT IS CUT IN, a dark polished stone. Take ONLY its darkness, as the value the piece must stand out against. Nothing of that floor appears in the picture.

THE CHANGE: paint the stone LIGHT, so the drop stands out clearly on that dark floor. The steps, the wall of blocks and the loose blocks become pale limestone, #cfc3a8, each top face and upper-left edge catching a pale cream catch-light and each block's underside a darker tan that is still clearly lighter than the floor. The posts are pale bleached wood, #c9b38a; the rope is pale hemp, #e0d2ae, the lightest line in the picture. The pit itself STAYS BLACK — the dark opening is what makes it a drop.

Matte paint, soft brush texture, no outlines: the catch-lights are lighter paint, not gloss, not shine, not a glow.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) everywhere outside the piece, exactly where it is in the reference. No gradient, no shadow on the magenta.
```

**Import:** `yarn import-tile art/masters/props/mechanism/light/dropSouth.webp --tier=mechanism/light --name=dropSouth --slot=prop --tight=21.18 --filter=smooth`

### `light/pipeHole` — the stone pipe's mouth, in the master and wizard walls

**THE PIPE HOLE STANDS ON THE WALL, NOT THE FLOOR, and master's and wizard's walls are the LIGHT surface** of
their rank (the rank-surfaces table above). So this is the one `light` entry that does not go lighter: the
mouth stays black and the lip ring gets a dark inner shadow AND a pale catch-light on its outer rim, so it reads
against a light face. It **WAITS ON `master/wall-face`**, whose landed master is its value reference; painted
before it, it is judged against the placeholder face. Cut to the same `pipeHole-mask.png` ellipse as the default,
so only the mouth lands and the room's own wall shows round it.

**Attach:**

1. `art/masters/props/default/pipeHole.webp` — the piece itself, to edit: shape, silhouette, camera
2. `art/masters/surfaces/master-wall-face.webp` — the wall face it sits in, for value only

```
FRAME: landscape, two units wide by one tall, exactly as the first reference. Do not re-compose it into a square. Paint over the first reference image itself.

THE FIRST ATTACHED IMAGE IS THE PIECE, already painted: the round MOUTH of a stone pipe set in a wall, a thick stone LIP ring round a black opening, the wall's blocks round it. Same object, same silhouette, same camera. Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it. Repaint value and light only.

THE SECOND ATTACHED IMAGE IS THE WALL FACE IT SITS IN. Take ONLY its value and colour range for the blocks round the mouth. Nothing of that wall's carving appears in the picture.

THE CHANGE: the blocks round the mouth take the second image's light values. The lip ring is pale limestone, #cfc3a8, with a pale cream catch-light round its upper-left outer rim and a deep shadow, #2a2622, round its inner edge where it turns into the pipe. The opening stays BLACK, deep, nothing in it.

Matte paint, soft brush texture, no outlines: the catch-lights are lighter paint, not gloss, not shine, not a glow.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) everywhere outside the wall piece, exactly where it is in the reference. No gradient, no shadow on the magenta.
```

**Import:** `yarn import-tile art/masters/props/mechanism/light/pipeHole.webp --tier=mechanism/light --name=pipeHole --slot=wall --filter=smooth --mask=art/masters/props/default/pipeHole-mask.png`

### `light/pipeHoleStone` — the stone pipe's mouth with a stone in it

**WAITS ON `light/pipeHole`**: an edit of it, as the default is, so the two swap on one wall.

**Attach:**

1. `art/masters/props/mechanism/light/pipeHole.webp` — the light pipe mouth, to edit
2. `art/masters/props/default/pipeHoleStone.webp` — the default mouth with its stone: the stone to add

```
FRAME: landscape, two units wide by one tall, exactly as the first reference. Do not re-compose it into a square. Paint over the first reference image itself.

THE FIRST ATTACHED IMAGE IS A PIPE MOUTH IN A WALL, already painted. Keep every edge, every proportion and every silhouette exactly as in the reference image — the same paint, nothing moved, resized, added or removed.

THE SECOND ATTACHED IMAGE SHOWS A LIMESTONE BLOCK lodged in the same mouth. Add that block, the same shape, the same size, the same place: cream limestone #ece3cf, a catch-light on its upper-left face, a dark shadow, #2a2622, where it meets the lip.

Matte paint, soft brush texture, no outlines, no gloss.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) everywhere outside the wall piece. No gradient, no shadow on the magenta.
```

**Import:** `yarn import-tile art/masters/props/mechanism/light/pipeHoleStone.webp --tier=mechanism/light --name=pipeHoleStone --slot=wall --filter=smooth --mask=art/masters/props/default/pipeHole-mask.png`

### `light/narrowAcross` — the narrow passage, wall across the corridor, in light values

**Attach:**

1. `art/masters/props/default/narrowAcross.webp` — the piece itself, to edit: shape, silhouette, camera
2. `art/masters/surfaces/master-floor.webp` — the dark floor it must read on, for value only

```
FRAME: portrait, two units wide by three tall, exactly as the first reference. Do not re-compose it into a square. Paint over the first reference image itself.

THE FIRST ATTACHED IMAGE IS THE PIECE, already painted: a block WALL across a corridor with a tall narrow CRACK through its middle, a coping along its top and fallen blocks at its foot. Same object, same silhouette, same camera. Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Repaint value and light only.

THE SECOND ATTACHED IMAGE IS THE FLOOR IT STANDS ON, a dark polished stone. Take ONLY its darkness, as the value the piece must stand out against. Nothing of that floor appears in the picture.

THE CHANGE: paint the wall LIGHT, so it stands out clearly on that dark floor. The blocks, the coping and the fallen blocks become pale limestone, #cfc3a8, the coping's top face and each block's upper-left edge catching a pale cream catch-light, the joints a fine darker line. The crack STAYS BLACK, top to bottom — it is the way through. A dark band, #2a2622, where the wall and the fallen blocks meet the ground.

Matte paint, soft brush texture, no outlines: the catch-lights are lighter paint, not gloss, not shine, not a glow.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) everywhere outside the piece, exactly where it is in the reference. No floor, no gradient, no shadow on the magenta.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold narrow --contents=across --colour=#a7b2be --floor=#8d98a5 --colour-deep=#5f6b77
yarn import-tile art/masters/props/mechanism/light/narrowAcross.webp --tier=mechanism/light --name=narrowAcross --slot=prop \
  --filter=smooth --seat="$SHADOW"
```

### `light/narrowAlong` — the narrow passage, wall along the corridor, in light values

**Attach:**

1. `art/masters/props/default/narrowAlong.webp` — the piece itself, to edit: shape, silhouette, camera
2. `art/masters/surfaces/master-floor.webp` — the dark floor it must read on, for value only

```
FRAME: portrait, two units wide by three tall, exactly as the first reference. Do not re-compose it into a square. Paint over the first reference image itself.

THE FIRST ATTACHED IMAGE IS THE PIECE, already painted: the same block wall seen end on — its narrow END and its long TOP running away from you, the CRACK cut across the top, fallen blocks either side. Same object, same silhouette, same camera. Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Repaint value and light only.

THE SECOND ATTACHED IMAGE IS THE FLOOR IT STANDS ON, a dark polished stone. Take ONLY its darkness, as the value the piece must stand out against. Nothing of that floor appears in the picture.

THE CHANGE: paint the wall LIGHT, so it stands out clearly on that dark floor. The top, the end and the fallen blocks become pale limestone, #cfc3a8, the long top catching a pale cream catch-light and the end face a darker tan that is still clearly lighter than the floor. The crack STAYS BLACK — it is the way through. A dark band, #2a2622, where the wall and the fallen blocks meet the ground.

Matte paint, soft brush texture, no outlines: the catch-lights are lighter paint, not gloss, not shine, not a glow.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) everywhere outside the piece, exactly where it is in the reference. No floor, no gradient, no shadow on the magenta.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold narrow --contents=along --colour=#a7b2be --floor=#8d98a5 --colour-deep=#5f6b77
yarn import-tile art/masters/props/mechanism/light/narrowAlong.webp --tier=mechanism/light --name=narrowAlong --slot=prop \
  --filter=smooth --seat="$SHADOW"
```

## Collection icons — sellables

The pictures the Collection shows for the junk the player finds and sells: one per sellable (`sellable/<id>`, landing
in `src/assets/sellables/<id>.webp`). Until a file lands the item keeps its glyph, so none of these blocks anything.
A camp part keeps its structure's art: parts get no icon of their own.

**One attachment: the chest, for the BRUSHWORK** — the finished camp art's matte finish, which every icon is painted
against. It is in `art/masters/camp/`.

**A square canvas, flat `#ff00ff` to the edges.** `yarn import-camp` keys the magenta out, keeps the master
in `art/masters/camp/<folder>/` and writes the shipped file. An icon casts no contact shadow and records no
foot: it is shown alone, not stood on sand. A return with a ground patch or a cast shadow is a re-roll.

**Wizard is the top difficulty, never a kind of magic.** A higher-tier sellable is richer in material (bronze,
silver, gold, lapis), and still an ordinary, worn object.

Entries are deleted as they land, like the rest of this file.

### `sellable/sell_silver_1` — Tarnished Silver Ankh

1. `art/masters/camp/chest.webp` — the finished chest, for the brushwork only

```
FRAME: square, 1:1, exactly as the camp art. The object stands alone, centred, on an invisible ground line at about 88% of the height, filling about 70% of the width. Do not crop it and do not re-compose it.

STYLE: painted illustration of a vivid game prop, matte: soft brush texture, NO outlines anywhere, every edge is a change of value between painted areas. Seen from slightly above, about 35 degrees down. Evenly lit by soft, neutral white light from the upper left: full, rich, saturated colour. Mid-tone to dark values with clear form shading, so the object stands out against pale sand, but never murky, grey or dull. Metals are saturated but matte, never glossy or shiny. No glow cast on anything, no light pool, no cast shadow on the ground, no sand, dirt, ash or ground patch under the object. No text, no frame, no border.

THE FIRST ATTACHED IMAGE IS A CHEST, already painted in the finished style of this set. Take ONLY its brushwork, its matte finish and the way it models form. Nothing of the chest itself appears in the picture.

SUBJECT: Tarnished Silver Ankh (Verkleurde Zilveren Ankh). An ankh, the looped cross of life, in tarnished silver, dulled to a grey with darker patches.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) that fills the whole square canvas to all four edges. No floor, no wall, no gradient, no sand, no shadow.
```

**Import:** `yarn import-camp <file> --out-dir=src/assets/sellables --name=sell_silver_1 --size=256`

### `sellable/sell_silver_2` — Silver Kohl Applicator

1. `art/masters/camp/chest.webp` — the finished chest, for the brushwork only

```
FRAME: square, 1:1, exactly as the camp art. The object stands alone, centred, on an invisible ground line at about 88% of the height, filling about 70% of the width. Do not crop it and do not re-compose it.

STYLE: painted illustration of a vivid game prop, matte: soft brush texture, NO outlines anywhere, every edge is a change of value between painted areas. Seen from slightly above, about 35 degrees down. Evenly lit by soft, neutral white light from the upper left: full, rich, saturated colour. Mid-tone to dark values with clear form shading, so the object stands out against pale sand, but never murky, grey or dull. Metals are saturated but matte, never glossy or shiny. No glow cast on anything, no light pool, no cast shadow on the ground, no sand, dirt, ash or ground patch under the object. No text, no frame, no border.

THE FIRST ATTACHED IMAGE IS A CHEST, already painted in the finished style of this set. Take ONLY its brushwork, its matte finish and the way it models form. Nothing of the chest itself appears in the picture.

SUBJECT: Silver Kohl Applicator (Zilveren Kohl-Applicator). A slender silver rod with a rounded tip and a small collar, once used to line the eyes, dull and clean of paint.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) that fills the whole square canvas to all four edges. No floor, no wall, no gradient, no sand, no shadow.
```

**Import:** `yarn import-camp <file> --out-dir=src/assets/sellables --name=sell_silver_2 --size=256`

### `sellable/sell_silver_3` — Dented Silver Bowl

1. `art/masters/camp/chest.webp` — the finished chest, for the brushwork only

```
FRAME: square, 1:1, exactly as the camp art. The object stands alone, centred, on an invisible ground line at about 88% of the height, filling about 70% of the width. Do not crop it and do not re-compose it.

STYLE: painted illustration of a vivid game prop, matte: soft brush texture, NO outlines anywhere, every edge is a change of value between painted areas. Seen from slightly above, about 35 degrees down. Evenly lit by soft, neutral white light from the upper left: full, rich, saturated colour. Mid-tone to dark values with clear form shading, so the object stands out against pale sand, but never murky, grey or dull. Metals are saturated but matte, never glossy or shiny. No glow cast on anything, no light pool, no cast shadow on the ground, no sand, dirt, ash or ground patch under the object. No text, no frame, no border.

THE FIRST ATTACHED IMAGE IS A CHEST, already painted in the finished style of this set. Take ONLY its brushwork, its matte finish and the way it models form. Nothing of the chest itself appears in the picture.

SUBJECT: Dented Silver Bowl (Gedeukte Zilveren Schaal). A small shallow offering bowl of silver, crushed in on one side, tarnished grey.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) that fills the whole square canvas to all four edges. No floor, no wall, no gradient, no sand, no shadow.
```

**Import:** `yarn import-camp <file> --out-dir=src/assets/sellables --name=sell_silver_3 --size=256`

### `sellable/sell_silver_4` — Silver Hair Pin

1. `art/masters/camp/chest.webp` — the finished chest, for the brushwork only

```
FRAME: square, 1:1, exactly as the camp art. The object stands alone, centred, on an invisible ground line at about 88% of the height, filling about 70% of the width. Do not crop it and do not re-compose it.

STYLE: painted illustration of a vivid game prop, matte: soft brush texture, NO outlines anywhere, every edge is a change of value between painted areas. Seen from slightly above, about 35 degrees down. Evenly lit by soft, neutral white light from the upper left: full, rich, saturated colour. Mid-tone to dark values with clear form shading, so the object stands out against pale sand, but never murky, grey or dull. Metals are saturated but matte, never glossy or shiny. No glow cast on anything, no light pool, no cast shadow on the ground, no sand, dirt, ash or ground patch under the object. No text, no frame, no border.

THE FIRST ATTACHED IMAGE IS A CHEST, already painted in the finished style of this set. Take ONLY its brushwork, its matte finish and the way it models form. Nothing of the chest itself appears in the picture.

SUBJECT: Silver Hair Pin (Zilveren Haarspeld). A simple long silver hair pin with a plain rounded head, slightly bent, dull grey.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) that fills the whole square canvas to all four edges. No floor, no wall, no gradient, no sand, no shadow.
```

**Import:** `yarn import-camp <file> --out-dir=src/assets/sellables --name=sell_silver_4 --size=256`

### `sellable/sell_silver_5` — Worn Silver Bracelet

1. `art/masters/camp/chest.webp` — the finished chest, for the brushwork only

```
FRAME: square, 1:1, exactly as the camp art. The object stands alone, centred, on an invisible ground line at about 88% of the height, filling about 70% of the width. Do not crop it and do not re-compose it.

STYLE: painted illustration of a vivid game prop, matte: soft brush texture, NO outlines anywhere, every edge is a change of value between painted areas. Seen from slightly above, about 35 degrees down. Evenly lit by soft, neutral white light from the upper left: full, rich, saturated colour. Mid-tone to dark values with clear form shading, so the object stands out against pale sand, but never murky, grey or dull. Metals are saturated but matte, never glossy or shiny. No glow cast on anything, no light pool, no cast shadow on the ground, no sand, dirt, ash or ground patch under the object. No text, no frame, no border.

THE FIRST ATTACHED IMAGE IS A CHEST, already painted in the finished style of this set. Take ONLY its brushwork, its matte finish and the way it models form. Nothing of the chest itself appears in the picture.

SUBJECT: Worn Silver Bracelet (Versleten Zilveren Armband). A thin silver bracelet, its clasp broken open so the band lies in a loose open ring, worn dull.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) that fills the whole square canvas to all four edges. No floor, no wall, no gradient, no sand, no shadow.
```

**Import:** `yarn import-camp <file> --out-dir=src/assets/sellables --name=sell_silver_5 --size=256`

### `sellable/sell_gold_1` — Small Gold Bead

1. `art/masters/camp/chest.webp` — the finished chest, for the brushwork only

```
FRAME: square, 1:1, exactly as the camp art. The object stands alone, centred, on an invisible ground line at about 88% of the height, filling about 70% of the width. Do not crop it and do not re-compose it.

STYLE: painted illustration of a vivid game prop, matte: soft brush texture, NO outlines anywhere, every edge is a change of value between painted areas. Seen from slightly above, about 35 degrees down. Evenly lit by soft, neutral white light from the upper left: full, rich, saturated colour. Mid-tone to dark values with clear form shading, so the object stands out against pale sand, but never murky, grey or dull. Metals are saturated but matte, never glossy or shiny. No glow cast on anything, no light pool, no cast shadow on the ground, no sand, dirt, ash or ground patch under the object. No text, no frame, no border.

THE FIRST ATTACHED IMAGE IS A CHEST, already painted in the finished style of this set. Take ONLY its brushwork, its matte finish and the way it models form. Nothing of the chest itself appears in the picture.

SUBJECT: Small Gold Bead (Kleine Gouden Kraal). One small round gold bead with a hole through it, warm and slightly dented.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) that fills the whole square canvas to all four edges. No floor, no wall, no gradient, no sand, no shadow.
```

**Import:** `yarn import-camp <file> --out-dir=src/assets/sellables --name=sell_gold_1 --size=256`

### `sellable/sell_gold_2` — Gold Leaf Fragment

1. `art/masters/camp/chest.webp` — the finished chest, for the brushwork only

```
FRAME: square, 1:1, exactly as the camp art. The object stands alone, centred, on an invisible ground line at about 88% of the height, filling about 70% of the width. Do not crop it and do not re-compose it.

STYLE: painted illustration of a vivid game prop, matte: soft brush texture, NO outlines anywhere, every edge is a change of value between painted areas. Seen from slightly above, about 35 degrees down. Evenly lit by soft, neutral white light from the upper left: full, rich, saturated colour. Mid-tone to dark values with clear form shading, so the object stands out against pale sand, but never murky, grey or dull. Metals are saturated but matte, never glossy or shiny. No glow cast on anything, no light pool, no cast shadow on the ground, no sand, dirt, ash or ground patch under the object. No text, no frame, no border.

THE FIRST ATTACHED IMAGE IS A CHEST, already painted in the finished style of this set. Take ONLY its brushwork, its matte finish and the way it models form. Nothing of the chest itself appears in the picture.

SUBJECT: Gold Leaf Fragment (Gouden Bladfragment). A sliver of gold leaf, a thin curled flake with ragged edges, warm yellow.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) that fills the whole square canvas to all four edges. No floor, no wall, no gradient, no sand, no shadow.
```

**Import:** `yarn import-camp <file> --out-dir=src/assets/sellables --name=sell_gold_2 --size=256`

### `sellable/sell_gold_3` — Thin Gold Earring

1. `art/masters/camp/chest.webp` — the finished chest, for the brushwork only

```
FRAME: square, 1:1, exactly as the camp art. The object stands alone, centred, on an invisible ground line at about 88% of the height, filling about 70% of the width. Do not crop it and do not re-compose it.

STYLE: painted illustration of a vivid game prop, matte: soft brush texture, NO outlines anywhere, every edge is a change of value between painted areas. Seen from slightly above, about 35 degrees down. Evenly lit by soft, neutral white light from the upper left: full, rich, saturated colour. Mid-tone to dark values with clear form shading, so the object stands out against pale sand, but never murky, grey or dull. Metals are saturated but matte, never glossy or shiny. No glow cast on anything, no light pool, no cast shadow on the ground, no sand, dirt, ash or ground patch under the object. No text, no frame, no border.

THE FIRST ATTACHED IMAGE IS A CHEST, already painted in the finished style of this set. Take ONLY its brushwork, its matte finish and the way it models form. Nothing of the chest itself appears in the picture.

SUBJECT: Thin Gold Earring (Dunne Gouden Oorring). A thin hammered gold earring, a slim crescent hoop, pale warm gold, slightly bent.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) that fills the whole square canvas to all four edges. No floor, no wall, no gradient, no sand, no shadow.
```

**Import:** `yarn import-camp <file> --out-dir=src/assets/sellables --name=sell_gold_3 --size=256`

### `sellable/sell_gold_4` — Gold-Flecked Shard

1. `art/masters/camp/chest.webp` — the finished chest, for the brushwork only

```
FRAME: square, 1:1, exactly as the camp art. The object stands alone, centred, on an invisible ground line at about 88% of the height, filling about 70% of the width. Do not crop it and do not re-compose it.

STYLE: painted illustration of a vivid game prop, matte: soft brush texture, NO outlines anywhere, every edge is a change of value between painted areas. Seen from slightly above, about 35 degrees down. Evenly lit by soft, neutral white light from the upper left: full, rich, saturated colour. Mid-tone to dark values with clear form shading, so the object stands out against pale sand, but never murky, grey or dull. Metals are saturated but matte, never glossy or shiny. No glow cast on anything, no light pool, no cast shadow on the ground, no sand, dirt, ash or ground patch under the object. No text, no frame, no border.

THE FIRST ATTACHED IMAGE IS A CHEST, already painted in the finished style of this set. Take ONLY its brushwork, its matte finish and the way it models form. Nothing of the chest itself appears in the picture.

SUBJECT: Gold-Flecked Shard (Goudgespikkelde Scherf). A broken piece of pale gilded plaster with flecks of real gold still clinging to its surface.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) that fills the whole square canvas to all four edges. No floor, no wall, no gradient, no sand, no shadow.
```

**Import:** `yarn import-camp <file> --out-dir=src/assets/sellables --name=sell_gold_4 --size=256`

### `sellable/sell_gold_5` — Chipped Gold Signet

1. `art/masters/camp/chest.webp` — the finished chest, for the brushwork only

```
FRAME: square, 1:1, exactly as the camp art. The object stands alone, centred, on an invisible ground line at about 88% of the height, filling about 70% of the width. Do not crop it and do not re-compose it.

STYLE: painted illustration of a vivid game prop, matte: soft brush texture, NO outlines anywhere, every edge is a change of value between painted areas. Seen from slightly above, about 35 degrees down. Evenly lit by soft, neutral white light from the upper left: full, rich, saturated colour. Mid-tone to dark values with clear form shading, so the object stands out against pale sand, but never murky, grey or dull. Metals are saturated but matte, never glossy or shiny. No glow cast on anything, no light pool, no cast shadow on the ground, no sand, dirt, ash or ground patch under the object. No text, no frame, no border.

THE FIRST ATTACHED IMAGE IS A CHEST, already painted in the finished style of this set. Take ONLY its brushwork, its matte finish and the way it models form. Nothing of the chest itself appears in the picture.

SUBJECT: Chipped Gold Signet (Beschadigde Gouden Zegelring). A gold signet ring with a flat oval bezel, its engraving worn smooth, a small chip out of the band.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) that fills the whole square canvas to all four edges. No floor, no wall, no gradient, no sand, no shadow.
```

**Import:** `yarn import-camp <file> --out-dir=src/assets/sellables --name=sell_gold_5 --size=256`

### `sellable/sell_divine_1` — Faded Lapis Scarab

1. `art/masters/camp/chest.webp` — the finished chest, for the brushwork only

```
FRAME: square, 1:1, exactly as the camp art. The object stands alone, centred, on an invisible ground line at about 88% of the height, filling about 70% of the width. Do not crop it and do not re-compose it.

STYLE: painted illustration of a vivid game prop, matte: soft brush texture, NO outlines anywhere, every edge is a change of value between painted areas. Seen from slightly above, about 35 degrees down. Evenly lit by soft, neutral white light from the upper left: full, rich, saturated colour. Mid-tone to dark values with clear form shading, so the object stands out against pale sand, but never murky, grey or dull. Metals are saturated but matte, never glossy or shiny. No glow cast on anything, no light pool, no cast shadow on the ground, no sand, dirt, ash or ground patch under the object. No text, no frame, no border.

THE FIRST ATTACHED IMAGE IS A CHEST, already painted in the finished style of this set. Take ONLY its brushwork, its matte finish and the way it models form. Nothing of the chest itself appears in the picture.

SUBJECT: Faded Lapis Scarab (Vervaagde Lapis Scarabee). A scarab beetle carved from deep blue lapis lazuli, its colour faded and chalky in places, a few gold flecks left.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) that fills the whole square canvas to all four edges. No floor, no wall, no gradient, no sand, no shadow.
```

**Import:** `yarn import-camp <file> --out-dir=src/assets/sellables --name=sell_divine_1 --size=256`

### `sellable/sell_divine_2` — Carnelian Eye Amulet

1. `art/masters/camp/chest.webp` — the finished chest, for the brushwork only

```
FRAME: square, 1:1, exactly as the camp art. The object stands alone, centred, on an invisible ground line at about 88% of the height, filling about 70% of the width. Do not crop it and do not re-compose it.

STYLE: painted illustration of a vivid game prop, matte: soft brush texture, NO outlines anywhere, every edge is a change of value between painted areas. Seen from slightly above, about 35 degrees down. Evenly lit by soft, neutral white light from the upper left: full, rich, saturated colour. Mid-tone to dark values with clear form shading, so the object stands out against pale sand, but never murky, grey or dull. Metals are saturated but matte, never glossy or shiny. No glow cast on anything, no light pool, no cast shadow on the ground, no sand, dirt, ash or ground patch under the object. No text, no frame, no border.

THE FIRST ATTACHED IMAGE IS A CHEST, already painted in the finished style of this set. Take ONLY its brushwork, its matte finish and the way it models form. Nothing of the chest itself appears in the picture.

SUBJECT: Carnelian Eye Amulet (Carneool Oog-Amulet). A protective eye amulet carved from blood-red carnelian, the eye in the style of the Eye of Horus, smooth and glowing.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) that fills the whole square canvas to all four edges. No floor, no wall, no gradient, no sand, no shadow.
```

**Import:** `yarn import-camp <file> --out-dir=src/assets/sellables --name=sell_divine_2 --size=256`

### `sellable/sell_divine_3` — Turquoise Inlay Chip

1. `art/masters/camp/chest.webp` — the finished chest, for the brushwork only

```
FRAME: square, 1:1, exactly as the camp art. The object stands alone, centred, on an invisible ground line at about 88% of the height, filling about 70% of the width. Do not crop it and do not re-compose it.

STYLE: painted illustration of a vivid game prop, matte: soft brush texture, NO outlines anywhere, every edge is a change of value between painted areas. Seen from slightly above, about 35 degrees down. Evenly lit by soft, neutral white light from the upper left: full, rich, saturated colour. Mid-tone to dark values with clear form shading, so the object stands out against pale sand, but never murky, grey or dull. Metals are saturated but matte, never glossy or shiny. No glow cast on anything, no light pool, no cast shadow on the ground, no sand, dirt, ash or ground patch under the object. No text, no frame, no border.

THE FIRST ATTACHED IMAGE IS A CHEST, already painted in the finished style of this set. Take ONLY its brushwork, its matte finish and the way it models form. Nothing of the chest itself appears in the picture.

SUBJECT: Turquoise Inlay Chip (Turkoois Inlegstukje). A single small square mosaic tile of turquoise stone, one edge chipped, rich blue-green.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) that fills the whole square canvas to all four edges. No floor, no wall, no gradient, no sand, no shadow.
```

**Import:** `yarn import-camp <file> --out-dir=src/assets/sellables --name=sell_divine_3 --size=256`

### `sellable/sell_divine_4` — Alabaster Canopic Shard

1. `art/masters/camp/chest.webp` — the finished chest, for the brushwork only

```
FRAME: square, 1:1, exactly as the camp art. The object stands alone, centred, on an invisible ground line at about 88% of the height, filling about 70% of the width. Do not crop it and do not re-compose it.

STYLE: painted illustration of a vivid game prop, matte: soft brush texture, NO outlines anywhere, every edge is a change of value between painted areas. Seen from slightly above, about 35 degrees down. Evenly lit by soft, neutral white light from the upper left: full, rich, saturated colour. Mid-tone to dark values with clear form shading, so the object stands out against pale sand, but never murky, grey or dull. Metals are saturated but matte, never glossy or shiny. No glow cast on anything, no light pool, no cast shadow on the ground, no sand, dirt, ash or ground patch under the object. No text, no frame, no border.

THE FIRST ATTACHED IMAGE IS A CHEST, already painted in the finished style of this set. Take ONLY its brushwork, its matte finish and the way it models form. Nothing of the chest itself appears in the picture.

SUBJECT: Alabaster Canopic Shard (Albasten Canopische Scherf). A broken curved piece of a pale alabaster jar, with a smooth outer face and a jagged torn edge, creamy white.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) that fills the whole square canvas to all four edges. No floor, no wall, no gradient, no sand, no shadow.
```

**Import:** `yarn import-camp <file> --out-dir=src/assets/sellables --name=sell_divine_4 --size=256`

### `sellable/sell_divine_5` — Obsidian Ritual Blade

1. `art/masters/camp/chest.webp` — the finished chest, for the brushwork only

```
FRAME: square, 1:1, exactly as the camp art. The object stands alone, centred, on an invisible ground line at about 88% of the height, filling about 70% of the width. Do not crop it and do not re-compose it.

STYLE: painted illustration of a vivid game prop, matte: soft brush texture, NO outlines anywhere, every edge is a change of value between painted areas. Seen from slightly above, about 35 degrees down. Evenly lit by soft, neutral white light from the upper left: full, rich, saturated colour. Mid-tone to dark values with clear form shading, so the object stands out against pale sand, but never murky, grey or dull. Metals are saturated but matte, never glossy or shiny. No glow cast on anything, no light pool, no cast shadow on the ground, no sand, dirt, ash or ground patch under the object. No text, no frame, no border.

THE FIRST ATTACHED IMAGE IS A CHEST, already painted in the finished style of this set. Take ONLY its brushwork, its matte finish and the way it models form. Nothing of the chest itself appears in the picture.

SUBJECT: Obsidian Ritual Blade (Obsidiaan Ritueel Mes). A leaf-shaped ceremonial blade of black volcanic obsidian, ground to a fine edge, glassy but painted matte, with a short wrapped handle.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) that fills the whole square canvas to all four edges. No floor, no wall, no gradient, no sand, no shadow.
```

**Import:** `yarn import-camp <file> --out-dir=src/assets/sellables --name=sell_divine_5 --size=256`

---

## Pharaoh — the set pieces

His three node chests and the kinds new with his activities ([themed-rooms.md](../game-design/themed-rooms.md)
§ Master): the treasury, the audience, the burial chamber, the Sed court, the sun court, the statue hall, the boat
pit and the shabti room. Each prop has a primitive in `renderProp.py` and a guarded block in `art/rebuild.sh`;
the seated colossus is `prim_statue`'s seated pose and the toppled one its `fallen` pose, so both are ENVELOPES
and carve inward like `master/statue`. The envoy frieze is the one FLAT thing here, straight to the generator.

The frames follow the footprints (`propFrameSize`). A single cell is portrait two by three and the fan, a cell
taller, two by five. The throne is two cells across, landscape three by two; the Sed throne is two across and a
cell taller, nine by ten, nearly square. The chariot is two by two, three by four; the colossus two by two and a
cell taller, nine by sixteen. The funeral boat and the fallen colossus are three cells long, landscape seven by
three.

The open chests are EDITS of the shut chests' own painted masters, so each waits for its shut chest: paint
`master/chestProp` before `master/chestPropOpen`, and `master/wardChest` before `master/wardChestOpen`.

The light shaft is sunlight lying on the floor, and its scaffold is only the shape of the patch: a thin
parallelogram rendered unlit. It is a FLAT FLOOR OVERLAY, not an object — the paint fills the shape with light
on granite, and nothing stands up out of it.

### `master/chestPropOpen` — the gilded chest, lid up, empty

Paint `master/chestProp` first: this is an edit of its master.

**Attach:**

1. `art/masters/props/master/chestProp.webp` — the chest itself, to edit: shape, silhouette, camera
2. `~/tile-previews/master-plain.png` — the material reference

```
FRAME: portrait, two units wide by three tall, exactly as the first reference. Do not re-compose it into a square. Paint over the first reference image itself.

THE FIRST ATTACHED IMAGE IS THE CHEST, already painted: a gilded chest on four short feet, a band where the lid meets the body, a stepped cavetto cornice forming the lid, an inlaid cartouche panel on its front. Same object, same camera, same paint. Keep every edge, every proportion and every silhouette of the body, the band, the panel and the feet exactly as in the reference image — do not move, resize, straighten, add, remove or restyle them, and do not change the angle it stands at.

THE ONE CHANGE: the chest is OPEN. The cavetto lid is raised on its back hinge and stands UPRIGHT behind the body, seen almost edge-on, a narrow stepped gilded band rising above the chest's back edge. The chest's mouth is an EMPTY dark interior, #1e1a16 at its deepest, the inside of the near wall catching a little light on bare dark timber. Nothing inside: no gold, no glow, nothing spilling out.

THE SECOND ATTACHED IMAGE IS THE FLOOR'S MATERIAL. Take only its paint quality from it; nothing of that floor appears in the picture.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) everywhere outside the chest, its lid and its shadow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold sealedChest --contents=cavetto --spin=25 --colour=#d9a93f --floor=#57534b
yarn import-tile art/masters/props/master/chestPropOpen.webp --tier=master --name=chestPropOpen --slot=prop \
  --filter=smooth --seat="$SHADOW"
```

### `master/wardChest` — the king's sealed coffer, ebony and ivory, gold bound

**Attach:**

1. `~/tile-previews/wardChest-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a CHEST on four short feet, the king's own sealed coffer. The band round its top is where the LID meets the body, and the lid overhangs it on every side. The strap over the lid and down its front is a CORD tied round two knobs, and the round lump on it is a clay SEAL.

EBONY, near-black with a deep brown grain, #2e2620, inlaid with narrow strips of creamy IVORY that divide the front and the sides into panels, each panel set with a small gilded rosette. The band round the lid is gold leaf, a flat warm ochre-yellow, worn through to the ebony at the corners. The cord is undyed linen, #b8ab8e. The seal is grey Nile clay, #6c6257, stamped with a recumbent jackal over nine bound captives — the royal necropolis seal, drawn as a small picture.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold sealedChest --spin=-27 --colour=#4a3a2c --floor=#57534b --colour-metal=#d9a93f
yarn import-tile art/masters/props/master/wardChest.webp --tier=master --name=wardChest --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/wardChestOpen` — the king's coffer, seal broken, empty

Paint `master/wardChest` first: this is an edit of its master.

**Attach:**

1. `art/masters/props/master/wardChest.webp` — the chest itself, to edit: shape, silhouette, camera
2. `~/tile-previews/master-plain.png` — the material reference

```
FRAME: portrait, two units wide by three tall, exactly as the first reference. Do not re-compose it into a square. Paint over the first reference image itself.

THE FIRST ATTACHED IMAGE IS THE CHEST, already painted: an ebony coffer on four short feet, inlaid with ivory strips and gilded rosettes, a gold band where the lid meets the body, a linen cord with a clay seal over the lid. Same object, same camera, same paint. Keep every edge, every proportion and every silhouette of the body, the band and the feet exactly as in the reference image — do not move, resize, straighten, add, remove or restyle them, and do not change the angle it stands at.

THE ONE CHANGE: the coffer is OPEN. The cord is cut and hangs loose down the front, the clay seal broken in two. The lid is raised on its back hinge and stands UPRIGHT behind the body, seen almost edge-on, a narrow ebony band rising above the coffer's back edge. The coffer's mouth is an EMPTY dark interior, #1e1a16 at its deepest, the inside of the near wall catching a little light. Nothing inside: no gold, no glow, nothing spilling out.

THE SECOND ATTACHED IMAGE IS THE FLOOR'S MATERIAL. Take only its paint quality from it; nothing of that floor appears in the picture.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.

BACKGROUND: a flat, solid #ff00ff magenta (red 255 green 0 blue 255) everywhere outside the chest, its lid and its shadow.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold sealedChest --spin=-27 --colour=#4a3a2c --floor=#57534b --colour-metal=#d9a93f
yarn import-tile art/masters/props/master/wardChestOpen.webp --tier=master --name=wardChestOpen --slot=prop \
  --filter=smooth --seat="$SHADOW"
```

### `master/throne` — a lion-legged throne on a stepped dais

**Attach:**

1. `~/tile-previews/throne-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, three units wide by two tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: the king's THRONE on its DAIS, the throne facing left. The tall slab at the right is the throne's BACK; the low panel along its side is an ARM; the seat lies between them; the four legs are LION LEGS, each ending in a paw resting on a small drum, the paws reaching left. The two dark slabs stepping up under it are the DAIS, and the small block on the upper step in front of the throne is a FOOTSTOOL.

The throne is GILDED — gold leaf over wood, a flat warm ochre-yellow — worn through to dark timber on the arm's top edge and on the paws, where hands and feet have rubbed it. The arm panel is filled with a winged cobra, its wings in blue-green faience and red carnelian inlay. The back is inlaid with a band of faience and gold rosettes along its top. The footstool is ebony inlaid with ivory, its top painted with a row of small bound captives lying face down, the king's enemies under his feet. The dais is polished BLACK GRANITE, close-grained, with a thin gold line along each step's edge.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold throne --spin=-6 --width=672 --height=448 --colour=#d9a93f --floor=#57534b --colour-stone=#2f2c28
yarn import-tile art/masters/props/master/throne.webp --tier=master --name=throne --slot=prop \
  --cells=2x1 --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/regaliaStand` — the crook, the flail and the double crown on a stand

**Attach:**

1. `~/tile-previews/regaliaStand-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a REGALIA STAND. The slab at the foot is its BASE; the upright is the POST; the board on top carries the DOUBLE CROWN — the squat cylinder with the tall narrow plate rising at its back is the DESHRET, the red crown of Lower Egypt, and the tall bulb rising out of it is the HEDJET, the white crown of Upper Egypt, with its round knob on top. The two staffs leaning crossed against the post's front are the CROOK, its hook curling out at the top right, and the FLAIL, its three strands hanging from its head at the top left.

The base is polished black granite; the post and the board are ebony. The deshret is red, a deep red ochre, matte like painted leather; the hedjet is a pale creamy white, its knob a little darker. A small gold COBRA rears at the front of the crown. The crook is banded all along its length in gold and dark blue faience; the flail's handle is gold, its strands strings of blue and gold beads.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold regaliaStand --spin=8 --colour=#d9a93f --floor=#57534b --colour-stone=#2f2c28 --colour-timber=#3a2a20
yarn import-tile art/masters/props/master/regaliaStand.webp --tier=master --name=regaliaStand --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/fan` — an ostrich-feather fan on a long gilded staff

**Attach:**

1. `~/tile-previews/fan-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by five tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a CEREMONIAL FAN standing in its stand. The footed block at the bottom is the STAND; the long upright is the STAFF, with two bands round it; the round disc at the top is the fan's PALM, and the half-round spread above it is the fan itself, made of OSTRICH FEATHERS set side by side in the palm.

The stand is polished black granite. The staff is gilded, its two bands blue-green faience. The palm is gilded and chased with a small lotus. The feathers are soft and full, each a long plume with a drooping tip, set alternately white and pale brown-grey, their edges feathery and soft against the magenta.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold fan --spin=4 --width=448 --height=1120 --colour=#d9a93f --floor=#57534b --colour-stone=#2f2c28
yarn import-tile art/masters/props/master/fan.webp --tier=master --name=fan --slot=prop \
  --tall=1 --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/canopicChest` — a gilded shrine-shaped chest, four jar lids

**Attach:**

1. `~/tile-previews/canopicChest-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a CANOPIC CHEST, the shrine that holds the four jars of the king's organs. The box is the SHRINE, standing on a SLEDGE of two runners; the band round its top is a moulding, and the slabs stepping out over it are a CAVETTO CORNICE. The sunken rectangle on its front is an INLAID PANEL. Standing up out of the top, inside the cornice, are the four LIDS of the jars, two in front and two behind, each a carved HEAD of the king in a striped royal headcloth.

The shrine is GILDED — gold leaf over wood, a flat warm ochre-yellow — worn through to dark timber on the cornice's steps and its front corners. The panel holds a kneeling goddess spreading her winged arms across it, her wings in blue-green faience and dark blue lapis. The sledge is ebony. The four heads are creamy ALABASTER, faintly banded, the stripes of the headcloth and the eyes picked out in thin black lines, the faces calm and plain. The top of the chest round the heads is in deep shadow.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold canopicChest --spin=16 --colour=#d9a93f --floor=#57534b --colour-stone=#2f2c28 --colour-timber=#3a2a20
yarn import-tile art/masters/props/master/canopicChest.webp --tier=master --name=canopicChest --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW" --scale=0.8
```

### `master/tributeHeap` — tribute of foreign peoples: ebony, ivory, a leopard skin, gold rings

**Attach:**

1. `~/tile-previews/tributeHeap-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: TRIBUTE laid on the floor. The three dark round logs stacked at the back are EBONY LOGS; the flat shape hanging down their front is a LEOPARD SKIN, its two dangling legs at its lower corners and its head at the top; the two long pale curved shapes lying in front are ELEPHANT TUSKS; the three upright circles at the right are heavy GOLD RINGS leaning together.

The ebony is near-black with a deep brown grain, its cut ends a paler brown showing the rings of the wood. The leopard skin is tawny ochre with dark brown rosettes all over it, its paws and the edge of the pelt a little ragged. The tusks are creamy ivory, yellowed toward the root and smooth toward the tip. The rings are gold, thick and plain.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold tributeHeap --spin=10 --colour=#d9a93f --floor=#57534b --colour-timber=#3a2a20 --colour-cloth=#c08a3e \
  --colour-limestone=#e6dcc4
yarn import-tile art/masters/props/master/tributeHeap.webp --tier=master --name=tributeHeap --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/shabtiBox` — a painted shabti box, its figures standing by

**Attach:**

1. `~/tile-previews/shabtiBox-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a SHABTI BOX and its figures. The box stands on two RUNNERS, open, with a painted BAND round its top; the three small figures standing up out of it and the row of four in front of it are SHABTIS, small mummiform servant figures; the half-round on its end against the box's left side is the box's vaulted LID, set down.

The box is wood painted black, its band and the edges of the lid painted ochre-yellow, and on its front a small painted scene of the king before a seated god, in red ochre, gold and blue. The inside of the box is in deep shadow. The shabtis are blue-green FAIENCE, each wrapped like a mummy with its arms crossed, a black-painted wig, a calm plain face, and a small hoe in each hand drawn in black.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold shabtiBox --spin=12 --colour=#d9a93f --floor=#57534b --colour-timber=#3a2a20 --colour-figure=#4f8a80
yarn import-tile art/masters/props/master/shabtiBox.webp --tier=master --name=shabtiBox --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW" --scale=0.6
```

### `master/pyramidion` — a gilded capstone on a granite plinth

The sun court stands several together; their sparkle is paint now and animation later.

**Attach:**

1. `~/tile-previews/pyramidion-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a PYRAMIDION, the capstone of a pyramid, standing on a low PLINTH. The pyramid is the capstone; the thin band under it is its gilded bedding; the slab under that is the plinth.

The capstone is GILDED all over, a flat warm ochre-yellow, its faces a little different from each other in value as the light falls on them. Cut into the face toward the viewer, in shallow relief, is a WINGED SUN DISC with a pair of eyes beneath it, drawn as small pictures. A few tiny bright flecks of light-gold, #f5dc8e, catch along the apex and the top of its edges — that is all the sun does here. The plinth is polished black granite.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine, beyond those few flecks at the apex.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold pyramidion --spin=18 --colour=#d9a93f --floor=#57534b --colour-stone=#2f2c28
yarn import-tile art/masters/props/master/pyramidion.webp --tier=master --name=pyramidion --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW" --scale=0.75
```

### `master/lightShaft` — a patch of sunlight lying on the floor

A FLAT FLOOR OVERLAY, walked over. The scaffold is the patch's shape and nothing else, so the prompt fills the
shape with light and says nothing stands in it. The mask is the patch; there is no seat, because light casts
no shadow.

**Attach:**

1. `~/tile-previews/lightShaft-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A flat shape lying on the floor, seen from above, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a PATCH OF SUNLIGHT on the floor of a dark granite hall, the sun falling through a slot in the roof far above. The pale shape is the patch of light; its outer rim is the soft edge of it.

Paint the light ON the stone: dark granite washed warm by low sun, a pale warm gold #e8d4a0 at the heart of the patch, deepening through #d9a93f toward its rim, the edge soft and slightly hazy rather than a hard line. A few fine specks of drifting dust catch the light inside it, and the faint grain of the granite shows through. There are no slab joints, no lines and no cracks inside the patch, and nothing stands in it.

Fill the whole shape to its edges. It is light and only light: no object, no beam, no rays, no lamp.

No highlights, no gloss, no rim light, no ground plane, no reflections, no shadow. Matte throughout. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold lightShaft --spin=14 --shadow=0 --unlit=daylight,haze --colour=#d9a93f --floor=#57534b
yarn import-tile art/masters/props/master/lightShaft.webp --tier=master --name=lightShaft --slot=prop \
  --filter=smooth --mask="$OBJ"
```

### `master/chariot` — the king's gilded chariot on six-spoked wheels

**Attach:**

1. `~/tile-previews/chariot-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, three units wide by four tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: the king's CHARIOT, standing without its horses. The platform is the CAR's floor; the upright panel at its front is the BREASTWORK, with a rail sweeping back from its top down each side; the two great circles are the WHEELS, each with SIX SPOKES and a HUB, on an AXLE across the back of the car; the long curved timber running forward from under the car and rising is the POLE, and the bar across its end, with two short hanging pieces, is the YOKE.

The car, the rails and the pole are GILDED — gold leaf over wood, a flat warm ochre-yellow — worn through to dark timber along the rails and the pole's top, where hands and harness have rubbed it. The breastwork panel is inlaid with rows of rosettes in blue-green faience, red carnelian and dark blue lapis. The wheels are gilded wood, their rims bound with a dark leather tyre, their hubs and spokes gilded. The axle is dark wood. The car's floor is a woven leather mesh, dark brown.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold chariot --spin=-35 --width=672 --height=896 --colour=#d9a93f --floor=#57534b --colour-timber=#3a2a20
yarn import-tile art/masters/props/master/chariot.webp --tier=master --name=chariot --slot=prop \
  --cells=2x2 --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/sedThrone` — the Sed festival's double throne under its canopy

**Attach:**

1. `~/tile-previews/sedThrone-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Nearly square, nine units wide by ten tall, exactly as the reference. Do not re-compose it into an exact square. Paint over the reference image itself.

The object: the DOUBLE THRONE of the Sed festival. Two lion-legged THRONES stand BACK TO BACK on one DAIS, the left one facing left and the right one facing right, their two tall backs rising side by side in the middle. Each has a low ARM panel and four LION LEGS with paws on small drums. The dais has a short STEP at each end. Over them stands a light CANOPY: four slender POSTS at the corners, a thin linen ROOF, a stepped CORNICE on top of it, and along the cornice's front edge a row of small rearing COBRAS.

The thrones are GILDED — gold leaf over wood, a flat warm ochre-yellow — the left one's arm panel inlaid with a white lily and the right one's with a papyrus clump, the plants of the two lands, in faience and carnelian. The dais is polished black granite with a thin gold line along its edge. The posts and the cornice are gilded; the roof is pale linen, its underside in soft shade. The cobras are gold with blue-green faience hoods.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold sedThrone --spin=-4 --width=756 --height=840 --colour=#d9a93f --floor=#57534b --colour-stone=#2f2c28 \
  --colour-cloth=#d8ccb0
yarn import-tile art/masters/props/master/sedThrone.webp --tier=master --name=sedThrone --slot=prop \
  --cells=2x1 --tall=1 --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/boundaryMarker` — a B-shaped Sed festival boundary stone

**Attach:**

1. `~/tile-previews/boundaryMarker-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Portrait, two units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: a BOUNDARY MARKER of the Sed festival, one of the pair the king runs between to claim his land. It is a low STONE laid flat on the ground, shaped in plan like a letter B on its back: a straight back edge and two rounded LOBES bulging toward the viewer. It rests on a thin dark BEDDING course that shows round its foot.

The marker is fine white LIMESTONE, dressed smooth and flat on top, its edges softened, a little dust settled in the notch between the lobes. Along its top, close to the edge, runs a thin incised line filled with gold. The bedding is black granite.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold boundaryMarker --spin=10 --colour=#d9a93f --floor=#57534b --colour-stone=#2f2c28 --colour-limestone=#d8ceb6
yarn import-tile art/masters/props/master/boundaryMarker.webp --tier=master --name=boundaryMarker --slot=prop \
  --filter=smooth --mask="$OBJ" --seat="$SHADOW" --scale=0.85
```

### `master/funeralBoat` — a cedar funeral barque in its boat pit

**Attach:**

1. `~/tile-previews/funeralBoat-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF. Landscape, seven units wide by three tall, exactly as the reference. Do not re-compose it into a square. Paint over the reference image itself.

The object: the king's FUNERAL BOAT lying in its BOAT PIT. The long curved shape is the HULL, rising at both ends into a tall POST bound from papyrus stems, each curling inward at the top into a flaring UMBEL; the box amidships is the CABIN under its flat ROOF; the two long timbers raking down at the right are STEERING OARS on their posts. The rectangular border round it all is the COPING of the pit, and the dark floor inside it is the pit's bottom in deep shadow.

The hull is CEDAR, warm reddish-brown, its long planks edged and pegged, oiled and smooth. The posts are bound with bands of red ochre and gold where the papyrus stems are tied; the umbels are painted green and gold. The cabin is panelled in blue, green and red ochre under a gilded cornice. The oar blades are each painted with an eye. The coping is polished black granite; the pit's bottom is near-black.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

Keep every edge, every proportion and every silhouette exactly as in the reference image — do not move, resize, straighten, add, remove or restyle any part of it, and do not change the angle it stands at. Paint only material and wear.

The shadow at its foot is part of the picture: paint it #3A342C, with no pink and no purple in it at all.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold funeralBoat --spin=-3 --width=980 --height=420 --colour=#d9a93f --floor=#57534b --colour-stone=#2f2c28 \
  --colour-timber=#7a4a2c
yarn import-tile art/masters/props/master/funeralBoat.webp --tier=master --name=funeralBoat --slot=prop \
  --cells=3x1 --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/colossus` — a seated colossus of the king

**Attach:**

1. `~/tile-previews/colossus-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF.

The object: a seated COLOSSUS of the king, cut from one block of black granite. He sits upright on a block THRONE, facing the viewer, hands flat on his knees. The tapering mass on his head is the NEMES, the striped royal headcloth, falling to his shoulders; a short false BEARD hangs from his chin. The slab he and his throne stand on is the PLINTH.

IT IS A CARVED OBJECT AND NOT A PERSON, and this matters more than any other line here. Egyptian statuary is BLOCK-CARVED: flat planes, hard arrises, and the figure never leaves the block it was cut from. His arms stay joined to his sides, his legs stay joined to the throne and to each other, and there is no daylight anywhere between a limb and the stone behind it. Nothing is undercut and nothing projects past the front edge of the plinth.

NO ANATOMY IS MODELLED: no muscle bellies, no nipples, no navel, no tendons, no separated toes, and not one highlight on a shoulder or a knee — a highlight there means a body is being painted, so paint the flat plane instead. He wears a pleated KILT to the knee and a broad COLLAR over his chest. He has no expression, no gesture and no lifelike proportions. This is a royal colossus with a fixed face, not a character and not an illustration of a man.

The stone is one material throughout, the figure, the throne and the plinth alike. Gilding is a flat colour laid over that stone, not a skin the figure wears.

THE REFERENCE IS A ROUGHED-OUT BLOCK. It is stone cut to the pose and deliberately left fat, and your job is to take the last of the waste off it.

CHANGE, freely, and ONLY this: the contour of the figure himself, and only by CUTTING. A shoulder gets its slope, a knee its arris, a jaw its plane. These are chisel cuts on a block, not modelling in clay — every mass stays square-shouldered and stays recognisably the mass it already is.

CARVE INWARD ONLY. Every cut goes INSIDE the rough shape you were given — take stone away, never add it outside the block's outline. Nothing may end up further left, right, higher or lower than the rough shape reaches.

EVERYTHING ELSE IS FIXED, and these five are not negotiable:

1. THE FRAME. Portrait, nine units wide by sixteen tall, exactly as the reference. Do not re-compose it into a square.
2. THE PERSPECTIVE, THE PROJECTION, THE ANGLE AND THE ROTATION ARE THE REFERENCE'S. Take all four from the reference image exactly and do not reason about them: whatever it does with verticals, with top faces, with depth and with which way the object is turned, do the same. It is not a photograph and not an isometric view, and it is not for you to correct into either. This is the ONE thing about the picture you are given rather than asked for.
3. HE SITS, facing the viewer, on his throne, his shins upright and his feet together on the plinth. Do not stand him up and do not turn him.
4. THE PLINTH IS EXACTLY AS THE REFERENCE DRAWS IT — its angle, its rotation, how much of its top shows, how its edges run. Do not swing it round, do not flatten it, do not straighten it.
5. THE PLACEMENT AND THE SIZE. Every part stays where the reference puts it, and the whole object stays as tall and as wide in the frame as it already is.

POLISHED BLACK GRANITE, close-grained, with a fine pale speckle. Gold leaf, a flat warm ochre-yellow, picks out ONLY the stripes of his nemes, the bands of his collar and the rearing cobra on his brow. His face and hands are bare granite. The throne's side is carved in sunk relief with two plants knotted round a lung and windpipe — the union of the two lands — drawn as a picture. The plinth is black granite with a gilded line along its top edge.

Gold here is a flat colour, not a metal: no highlights, no reflections, no shine.

You are re-carving a shape, not re-staging a photograph. If the plinth ends up pointing away from the viewer, the projection is wrong however good the figure is.

ANYTHING DRAWN OUTSIDE THE ROUGH SHAPE IS CUT OFF, fingers and toes included, and a clipped limb reads as an amputation. Nothing is added below the plinth either — no ground, no shadow, no floor.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold statue --contents=seated --spin=-8 --width=630 --height=1120 --colour=#d9a93f --colour-figure=#8a7434 \
  --floor=#57534b
yarn import-tile art/masters/props/master/colossus.webp --tier=master --name=colossus --slot=prop \
  --cells=2x2 --tall=1 --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/fallenColossus` — the colossus toppled, broken at the knees

**Attach:**

1. `~/tile-previews/fallenColossus-master.png` — the scaffold
2. `~/tile-previews/master-plain.png` — the material reference

```
A wall-less product shot of a single object, painted in flat matte gouache, no background, on pure magenta #FF00FF.

The object: a seated COLOSSUS of the king, cut from one block of black granite, that has TOPPLED and lies on its side. His head, in the striped NEMES headcloth, is at the LEFT; his torso, his arms and the block THRONE he sat on lie along the ground to the right of it, his chest and face still turned toward the viewer, the stumps of his thighs reaching toward the viewer and ending in a broken face. At the RIGHT, apart from him, his empty PLINTH still stands, and on it his SHINS and FEET, broken off at the knee. Between the two lie broken BLOCKS fallen from the break.

IT IS A CARVED OBJECT AND NOT A PERSON, and this matters more than any other line here. Egyptian statuary is BLOCK-CARVED: flat planes, hard arrises, and the figure never leaves the block it was cut from. His arms stay joined to his sides and to the throne, and there is no daylight anywhere between a limb and the stone behind it.

NO ANATOMY IS MODELLED: no muscle bellies, no nipples, no navel, no tendons, no separated toes, and not one highlight on a shoulder or a knee — a highlight there means a body is being painted, so paint the flat plane instead. He wears a pleated KILT and a broad COLLAR. He has no expression and no lifelike proportions. This is a broken monument, not a fallen man.

The stone is one material throughout, the figure, the throne, the plinth and the fallen blocks alike. Every break is a raw, rough, paler face of fresh stone, granular and unpolished, against the polished surfaces round it.

THE REFERENCE IS A ROUGHED-OUT BLOCK. It is stone cut to the pose and deliberately left fat, and your job is to take the last of the waste off it.

CHANGE, freely, and ONLY this: the contour of the figure himself and of the broken stone, and only by CUTTING. A shoulder gets its slope, a jaw its plane, a break its ragged edge. These are chisel cuts on a block, not modelling in clay — every mass stays square-shouldered and stays recognisably the mass it already is.

CARVE INWARD ONLY. Every cut goes INSIDE the rough shape you were given — take stone away, never add it outside the block's outline. Nothing may end up further left, right, higher or lower than the rough shape reaches.

EVERYTHING ELSE IS FIXED, and these five are not negotiable:

1. THE FRAME. Landscape, seven units wide by three tall, exactly as the reference. Do not re-compose it into a square.
2. THE PERSPECTIVE, THE PROJECTION, THE ANGLE AND THE ROTATION ARE THE REFERENCE'S. Take all four from the reference image exactly and do not reason about them: whatever it does with verticals, with top faces, with depth and with which way the object is turned, do the same. It is not a photograph and not an isometric view, and it is not for you to correct into either. This is the ONE thing about the picture you are given rather than asked for.
3. HE LIES ON HIS SIDE, head to the left, his front toward the viewer. Do not stand him up, do not roll him onto his back, and do not join him to the feet on the plinth.
4. THE PLINTH IS EXACTLY AS THE REFERENCE DRAWS IT — its angle, its rotation, how much of its top shows, how its edges run. Do not swing it round, do not flatten it, do not straighten it.
5. THE PLACEMENT AND THE SIZE. Every part stays where the reference puts it, and the whole object stays as tall and as wide in the frame as it already is.

POLISHED BLACK GRANITE, close-grained, with a fine pale speckle, dulled with dust where it lies. Gold leaf, a flat warm ochre-yellow, survives only in worn traces on the stripes of his nemes and the bands of his collar, scraped through to the stone. His face is bare granite. The plinth is black granite with a worn gilded line along its top edge.

You are re-carving a shape, not re-staging a photograph. If the plinth ends up pointing away from the viewer, the projection is wrong however good the figure is.

ANYTHING DRAWN OUTSIDE THE ROUGH SHAPE IS CUT OFF. Nothing is added below the figure or the plinth either — no ground, no shadow, no floor.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, as if lit by one dull lamp. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

Then, once the return is in `~/Downloads`:

```sh
scaffold statue --contents=fallen --spin=-4 --width=980 --height=420 --colour=#d9a93f --colour-figure=#8a7434 \
  --floor=#57534b
yarn import-tile art/masters/props/master/fallenColossus.webp --tier=master --name=fallenColossus --slot=prop \
  --cells=3x1 --filter=smooth --mask="$OBJ" --seat="$SHADOW"
```

### `master/envoyFrieze` — a painted frieze of foreign envoys bringing tribute

**Attach:** `~/tile-previews/master-plain.png` — the material reference. A flat item has no scaffold.

```
A single flat object, painted in flat matte gouache, on pure magenta #FF00FF. Landscape, exactly two units wide by one tall. Do not re-compose it square. ONE OBJECT, AND IT FILLS THE FRAME, reaching the left and right edges. The magenta fills the frame around it to its edges: there is no wall, no floor and no surface behind the object. Seen straight on, flat, no perspective.

The object: a painted FRIEZE, a long plastered panel with a border of blue and gold bands along its top and bottom. Between the borders walks a PROCESSION of foreign ENVOYS, all in profile and all facing right, each one carrying tribute to the king: a Nubian with a tray of gold rings and a leopard skin over his arm, a Syrian with a tall gold vase, a man of Punt carrying a small incense tree in a basket, and a second Nubian leading a giraffe on a rope. Every figure is CLOTHED to the shins in a long robe or a long kilt — white linen, a red-and-blue patterned wool, a spotted hide — and drawn in the flat Egyptian manner, the figures evenly spaced along one ground line.

The ground of the panel is a pale warm ochre, #e8d4a0. The figures are painted in flat fields of red ochre, black, Egyptian blue, white and gold, with thin dark outlines as on a tomb wall. The gold is a flat warm ochre-yellow, #d9a93f. No word, no letter, no numeral and no hieroglyph appears anywhere on it.

No highlights, no gloss, no rim light, no ground plane, no reflections. Matte throughout, evenly lit, crisp and clean. Pharaoh's tomb: black granite, alabaster, faience inlay and gold leaf. Rich, but matte — gold here is a flat warm ochre-yellow, never a metallic highlight.
```

**Import:** `yarn import-tile art/masters/props/master/envoyFrieze.webp --tier=master --name=envoyFrieze --slot=wall --filter=smooth --trim`

## Rush hour harbour — five

The rush hour board painted as boats jammed at a reed-marsh landing on the Nile, for the `water` role. The
ibis journey (`junior_1`) is restricted to `water` and draws rush hour from it, and today rush hour wears
its plain blocks there; this face is what those rooms show instead. It is the market lane's five images
with the nouns swapped — ground, `piece2`, `piece3`, the player's own, a walled cell — and the rules are
the market's, in `art-pipeline.md` §A: seen straight down, no lighting direction (a vertical piece is the
same image turned 90°, so rotate every return and look at it), the player's own told apart by its POINTED
PROW first and its colour second, and the walled cell a different KIND of thing from a boat, not a darker
one. The board lays its own hatch over the wall and its own seams over the ground.

**These are not map tiles, so three things differ from the entries above.** There is no scaffold: the one
attachment is the matching market image, for frame, scale and layout only. The frame is a SQUARE on
magenta, as §A.2 asks — a generator returns no 2:1 or 3:1, so each piece is asked to lie across the
middle with room round it and is squashed to its exact ratio on import. And `--land` does not run these:
put the download in place as the master by hand, then run the entry's import line.

Make the attachments once, from the shipped market art (pieces flattened onto magenta and set in a square,
so the reference shows the frame the return should come back in), and the folders the masters and the
sprites land in:

```sh
mkdir -p ~/tile-previews art/masters/rushHour/harbour src/assets/rushHour/harbour
magick src/assets/rushHour/market/ground.webp ~/tile-previews/rushHour-market-ground.png
magick src/assets/rushHour/market/piece2.webp -resize 200% -background '#ff00ff' -alpha remove -gravity center -extent 1536x1536 ~/tile-previews/rushHour-market-piece2.png
magick src/assets/rushHour/market/piece3.webp -resize 200% -background '#ff00ff' -alpha remove -gravity center -extent 2304x2304 ~/tile-previews/rushHour-market-piece3.png
magick src/assets/rushHour/market/player.webp -resize 200% -background '#ff00ff' -alpha remove -gravity center -extent 1536x1536 ~/tile-previews/rushHour-market-player.png
magick src/assets/rushHour/market/wall.webp -resize 400% -background '#ff00ff' -alpha remove ~/tile-previews/rushHour-market-wall.png
```

Each download is kept as `art/masters/rushHour/harbour/<name>.png` before its import runs. The import keys
the magenta out, pulls the pink spill off the edge, crops to the whole boat (§A.6: whole object inside its
box, nothing sawn off) and squashes it to the §A.2 size.

### `harbour/ground` — shallow Nile water at a reed-marsh landing

**Attach:** `~/tile-previews/rushHour-market-ground.png` — the market's street, for paint quality and how even the square is

```
Square, exactly one by one, as the reference. Do not re-compose it into a landscape or a portrait.
Top-down game texture, seen straight down, zero perspective, zero foreshortening. Completely flat
omnidirectional lighting: no cast shadow, no highlight favouring any one side, no sun glint — the image
must look the same when rotated 90 degrees.
A square of ground filling the whole canvas edge to edge: the slow shallow water of a Nile reed-marsh
landing, seen from above. Murky silted water, green-brown, opaque, with faint slow ripples, soft swirls of
paler silt, a few floating reed fragments and broken papyrus stalks drifting flat on the surface, here and
there a small floating lotus leaf. No boats, no plants standing up, no bank, no shore, no quay, no objects
big enough to notice, no focal point. No lanes, no grid, no lines: the game draws its own lanes over it.
Even across the whole square, no corner busier than another.
Dark and low contrast, so the boats laid on top read clearly: silted water #34402f, deeper patches
#28322a, paler silt swirls #46523c, drifting reed #6b6446. Nothing lighter than #6b6446, nothing darker than
#1a201a. No reflections of anything, no sky in the water, no white highlights, no sparkle.
HAND-PAINTED digital texture art: matte, visible soft brush texture, fine grit and speckle, forms modelled
with soft shading. Painted rather than drawn.
NO OUTLINES ANYWHERE — no black contour around anything, no ink, no cel shading, no vector look.
No text, no letters, no watermark, no logo, no frame, no border, no vignette.
THE ATTACHED IMAGE IS A STYLE REFERENCE ONLY. Match its paint quality, its restraint and how evenly it
covers the square. Do NOT take its colours, its paving or its subject from it: that is a dusty street, and
this is water.
```

**Import:** `magick art/masters/rushHour/harbour/ground.png -resize '1024x1024!' -quality 80 src/assets/rushHour/harbour/ground.webp`

### `harbour/piece2` — a short papyrus skiff with fish baskets

**Attach:** `~/tile-previews/rushHour-market-piece2.png` — the market's short sledge, for frame, scale and layout only

```
Square, exactly one by one, as the reference. Do not re-compose it into a landscape or a portrait.
Top-down orthographic game sprite, seen straight down, zero perspective, zero foreshortening. Completely
flat omnidirectional lighting: no cast shadow, no drop shadow, no highlight favouring any one side — the
image must look the same when rotated 90 degrees.
ONE object: a short working skiff of the Nile marshes, seen from directly above. Its hull is thick bundles
of dry papyrus reed lashed together side by side with bands of cord, making a flat raft-like boat. On its
deck: a heap of brown fishing net and two round wicker fish baskets. Both ends of the hull are IDENTICAL
and BLUNT, the reed bundles cut straight across — no bow, no stern, no raised or curled end, no pointed end,
no steering oar, no mast, no sail, no paddle, nothing sticking out past the hull.
It lies flat across the middle of the square with its long side running left to right, about twice as long
as it is wide, with clear magenta round every side of it: nothing cut off by the frame.
Dry straw papyrus #a08e5e, its shadowed bundles #6e6244, cord bands #6b5a3a, net and baskets dull brown
#7a6648. Dull and plain, a working boat. Nothing lighter than #cdbb86, nothing darker than #3e3422. No gold,
no bright colour, no paint on the hull.
HAND-PAINTED digital art: matte, visible soft brush texture, fine grit, forms modelled with soft shading.
Painted rather than drawn.
NO OUTLINES ANYWHERE — no black contour around anything, no ink, no cel shading, no vector look.
Solid magenta background #FF00FF filling the frame around the object to every edge: no water, no ground,
no shadow under the boat, no gradient, no vignette, no border, no text, no watermark.
THE ATTACHED IMAGE IS FOR FRAME, SCALE AND LAYOUT ONLY: where the object lies in the square and how much
of it it fills. Do NOT take its colours, its wood, its sacks or its subject from it: that is a sledge, and
this is a reed boat.
```

**Import:** `magick art/masters/rushHour/harbour/piece2.png -fuzz 20% -transparent '#ff00ff' -channel RB -fx 'u-max(0,min(r,b)-g)' +channel -trim +repage -resize '512x256!' -quality 80 src/assets/rushHour/harbour/piece2.webp`

### `harbour/piece3` — a long reed barge loaded with water jars

**Attach:** `~/tile-previews/rushHour-market-piece3.png` — the market's long sledge, for frame, scale and layout only

```
Square, exactly one by one, as the reference. Do not re-compose it into a landscape or a portrait.
Top-down orthographic game sprite, seen straight down, zero perspective, zero foreshortening. Completely
flat omnidirectional lighting: no cast shadow, no drop shadow, no highlight favouring any one side — the
image must look the same when rotated 90 degrees.
ONE object: a long cargo barge of the Nile marshes, seen from directly above. Its hull is thick bundles of
dry papyrus reed lashed together side by side with bands of cord, the same make as a matching shorter
skiff. On its deck: a row of tall clay water jars lying on their sides in loose straw, held down under rope
netting. Both ends of the hull are IDENTICAL and BLUNT, the reed bundles cut straight across — no bow, no
stern, no raised or curled end, no pointed end, no steering oar, no mast, no sail, no paddle, nothing
sticking out past the hull.
It lies flat across the middle of the square with its long side running left to right, about three times
as long as it is wide, with clear magenta round every side of it: nothing cut off by the frame.
Dry straw papyrus #a08e5e, its shadowed bundles #6e6244, cord bands and netting #6b5a3a, the jars dull red
clay #8a5e44. Dull and plain, a working boat. Nothing lighter than #cdbb86, nothing darker than #3e3422. No
gold, no bright colour, no paint on the hull.
HAND-PAINTED digital art: matte, visible soft brush texture, fine grit, forms modelled with soft shading.
Painted rather than drawn.
NO OUTLINES ANYWHERE — no black contour around anything, no ink, no cel shading, no vector look.
Solid magenta background #FF00FF filling the frame around the object to every edge: no water, no ground,
no shadow under the boat, no gradient, no vignette, no border, no text, no watermark.
THE ATTACHED IMAGE IS FOR FRAME, SCALE AND LAYOUT ONLY: where the object lies in the square and how much
of it it fills. Do NOT take its colours, its wood, its stone blocks or its subject from it: that is a
sledge, and this is a reed boat.
```

**Import:** `magick art/masters/rushHour/harbour/piece3.png -fuzz 20% -transparent '#ff00ff' -channel RB -fx 'u-max(0,min(r,b)-g)' +channel -trim +repage -resize '768x256!' -quality 80 src/assets/rushHour/harbour/piece3.webp`

### `harbour/player` — the explorer's own skiff, prow pointing at the way out

**Attach:** `~/tile-previews/rushHour-market-player.png` — the market's own sledge, for frame, layout and where the point goes

```
Square, exactly one by one, as the reference. Do not re-compose it into a landscape or a portrait.
Top-down orthographic game sprite, seen straight down, zero perspective, zero foreshortening. Completely
flat omnidirectional lighting: no cast shadow, no drop shadow, no highlight favouring any one side — the
image must look the same when rotated 90 degrees.
ONE object: the explorer's own small boat, seen from directly above. It is the ONE boat on the board that
is not a plain blunt rectangle: in plan its RIGHT end narrows to a sharp point like an arrowhead, ending in
a carved papyrus-flower finial, unmistakably pointing right. The LEFT end is square and flat, cut straight
across. A light planked hull of polished cedar with a narrow gilded rim, a folded linen awning and a coil
of bright rope amidships, the planks lashed with bright amber-gold cord #f59e0b. Clearly warmer and
brighter than the dull straw working boats around it. No mast, no sail, no oars, no steering oar, nothing
sticking out past the hull.
It lies flat across the middle of the square with its long side running left to right, about twice as long
as it is wide, point included, with clear magenta round every side of it: nothing cut off by the frame.
Warm cedar #9a5f34, its shadowed planks #6e4024, gilded rim #d9a93f, amber cord #f59e0b, linen #cdbb96.
Nothing lighter than #f0d79a, nothing darker than #3a2416. Gold is a flat warm ochre-yellow, never a
metallic glint.
HAND-PAINTED digital art: matte, visible soft brush texture, fine grit, forms modelled with soft shading.
Painted rather than drawn.
NO OUTLINES ANYWHERE — no black contour around anything, no ink, no cel shading, no vector look.
Solid magenta background #FF00FF filling the frame around the object to every edge: no water, no ground,
no shadow under the boat, no gradient, no vignette, no border, no text, no watermark.
THE ATTACHED IMAGE IS FOR FRAME, LAYOUT AND WHERE THE POINT GOES ONLY: square left end, pointed right
end, how much of the square it fills. Do NOT take its runners, its sacks or its subject from it: that is a
sledge, and this is a boat.
```

**Import:** `magick art/masters/rushHour/harbour/player.png -fuzz 20% -transparent '#ff00ff' -channel RB -fx 'u-max(0,min(r,b)-g)' +channel -trim +repage -resize '512x256!' -quality 80 src/assets/rushHour/harbour/player.webp`

### `harbour/wall` — a clump of living papyrus, rooted in the shallows

**Attach:** `~/tile-previews/rushHour-market-wall.png` — the market's walled cell, for frame and how much of the square it fills only

```
Square, exactly one by one, as the reference. Do not re-compose it into a landscape or a portrait.
Top-down orthographic game sprite, seen straight down, zero perspective, zero foreshortening. Completely
flat omnidirectional lighting: no cast shadow, no drop shadow, no highlight favouring any one side — the
image must look the same when rotated 90 degrees.
ONE object: a dense clump of LIVING papyrus growing up out of the shallows, seen from directly above. From
above it is round: a mass of green stems crowded together, each topped by a spreading fan-shaped tuft of
fine green threads, the tufts overlapping into one thick rosette, with a ring of dark wet mud and old brown
stalks at its foot. It is ROOTED and IMMOVABLE, a plant standing in the river bed. It must read as a
different kind of thing from the boats on the board: NOT cut reeds, NOT bundled, NOT dry, no cord, no rope,
no boat shape, nothing long or rectangular, nothing that looks liftable or carried.
It fills the square: round, touching all four sides, magenta only in the four corners.
Living green #4f6b34, fresh tufts #7a8f45, shaded stems #34491f, mud and old stalks #3b3324. Green and
alive, clearly not the dry straw of a reed boat. Nothing lighter than #a7b36a, nothing darker than
#1e2614.
HAND-PAINTED digital art: matte, visible soft brush texture, fine grit, forms modelled with soft shading.
Painted rather than drawn.
NO OUTLINES ANYWHERE — no black contour around anything, no ink, no cel shading, no vector look.
Solid magenta background #FF00FF in the corners around the object: no water, no ground, no shadow under it,
no gradient, no vignette, no border, no text, no watermark.
THE ATTACHED IMAGE IS FOR FRAME AND HOW MUCH OF THE SQUARE IT FILLS ONLY. Do NOT take its colours, its
stone or its subject from it: that is a block of masonry, and this is a growing plant.
```

**Import:** `magick art/masters/rushHour/harbour/wall.png -fuzz 20% -transparent '#ff00ff' -channel RB -fx 'u-max(0,min(r,b)-g)' +channel -trim +repage -resize '256x256!' -quality 80 src/assets/rushHour/harbour/wall.webp`
