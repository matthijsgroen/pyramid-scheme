# Paths (connect these, keep those apart)

Concept doc for the proposed expert family in `PUZZLE_FAMILIES.md` §4.44. Square tiles fill an irregular
courtyard. Figures stand around its rim and on a shrine. A challenge says which figures share one path network
and which groups are never joined. **The core: connect these, and not those.**

> **Probed, not built.** A generator, a technique solver and a brute-force oracle exist in
> `src/mods/puzzle/game/probes/paths.ts`; there is no UI, no registration and no seed list. Every number below
> comes from `yarn tsx scripts/probeFamilies.ts paths 50` (seeds 1 to 50 per row).

## 1. Rules

- The courtyard is an irregular shape inside a 4×4 box: a **plus** (corners cut), an **ell**, or a rectangle with
  **pillars** (dead squares). Never a plain square.
- **Every side of every tile joins another side of the same tile.** No tile has a dead end, so a path never ends
  inside the courtyard. **Loose ends exist only at the rim**: the courtyard's edge, a pillar's face, or a
  shrine's wall.
- Some cells hold fixed tiles. The player holds the rest, one tile per open cell, and places and turns them.
- **A shrine** may stand on one cell: a figure whose path leaves by two or three of the shrine's sides. Its other
  sides are walls.
- **Figures** stand at rim openings on the courtyard's edge. **An outer road** joins two rim openings outside the
  courtyard.
- **The challenge is groups, never pair lines.** A group statement says "these figures are one network". An
  apart statement says "these two groups are never joined", where a group can be a single figure. A figure in no
  statement is free.
- **The figure tile** (a tile carrying a figure, so placing it moves the figure) comes in at **master**. It is not
  part of expert and is not probed.

## 2. The tile set

| tile         | strands                              | turns |
| ------------ | ------------------------------------ | ----: |
| `crossroads` | all four sides joined                |     1 |
| `bridge`     | two straights crossing, never joined |     1 |
| `hairpins`   | two bends in opposite corners, apart |     2 |

**The designer's reasoning:** having no dead ends at all is what makes the route a dilemma. Every tile carries
every path that reaches it on to somewhere, so laying a tile never stops a path; it only decides where the path
goes and what it meets. A tile with a stub would give the player a way to end a path, which dissolves the
choice.

**These three are all there is.** A split of four sides with no side left alone is either one strand of four
(the crossroads) or two strands of two; two strands of two are either both straight (the bridge) or both bent
(the hairpins, in two turns). There is no fourth stub-free tile on a square. Earlier probes used a six-tile set
with stubs (fork, bend and straight with stubs); that set is retired.

**Why the set is ours.** It follows from one rule, "no dead ends", applied to every possible split of a square,
rather than from any box. The "every side open" idea is the genre. The probe could not compare this table with
Magic Forest's tiles (no copy at hand); the designer has the box.

## 3. The rung ladder

`PATH_RUNGS`, cheapest first. The solver keeps, per open cell, the tile-and-turn options still possible (four at
most: crossroads, bridge, two hairpins). There is no fitting rung: every side is open, so no tile ever fits worse
than another at a seam.

| rung      | the move                                                                                                         |
| --------- | ---------------------------------------------------------------------------------------------------------------- |
| `stock`   | every tile of a kind is spoken for, so no other cell takes one; or exactly as many cells can take it as are held |
| `apart`   | this option would join two groups kept apart, given what is already settled                                      |
| `connect` | with this option some group could never join, however the rest is laid                                           |
| `trial`   | lay one option and run the rungs above; if the courtyard breaks, strike it                                       |

A step is one rung striking options in one cell.

## 4. Generation

1. Cut the courtyard, place the shrine (if any), lay a random tile and turn in every other cell.
2. Turn some rim openings into an outer road; stand figures at a share of the rest (`figureShare`).
3. Every network with a figure becomes a group; every pair of groups starts as an apart statement.
4. Move tiles from the courtyard into the hand in random order **while the ladder up to `connect` still
   finishes**. Every kept board is therefore finished by the ladder without `trial`, by construction.
5. **Strike whole statements** in random order while it still finishes: an apart statement goes, a group is cut
   back to the one figure an apart statement names. Then drop group members while it still finishes. What is
   left is **irreducible**: no statement can go. It is not proven the smallest possible.
6. Redraw a board whose solve never uses `apart` (`requiresApart`).

The oracle (`countLays`) searches every lay of the hand, cutting a partial lay once it joins an apart pair or a
group can no longer join with every empty cell a crossroads.

## 5. Measured

50 boards per row. Every row is the expert setting (figures on every edge opening, cap `connect`, `apart`
required, hand up to 8) with one knob changed. Every board in every row was unique by the oracle, and no seed
gave up. "Bare unique" counts boards still unique with the challenge struck.

| setting                                 | draws | bare unique | hand             | steps            | statements (min–max, median) | figures named | `apart` | `connect` | `trial` needed |
| --------------------------------------- | ----: | ----------: | ---------------- | ---------------- | ---------------------------- | ------------- | ------: | --------: | -------------: |
| plus + shrine                           |    82 |           0 | 3–8 (median 6)   | 4–18 (median 11) | 1–6, 3                       | median 5      |      50 |        42 |              0 |
| ell + shrine + road                     |    73 |           0 | 3–8 (median 6)   | 3–18 (median 10) | 1–6, 3                       | median 5      |      50 |        43 |              0 |
| 3×4 rect + 1 pillar                     |   113 |           0 | 6–8 (median 8)   | 7–18 (median 14) | 2–8, 4                       | median 8      |      50 |        49 |              0 |
| **4×4 rect + 2 pillars + shrine**       |    97 |           0 | 6–8 (median 8)   | 6–19 (median 15) | 2–8, 5                       | median 9      |      50 |        50 |              0 |
| **expert: same, at most 5 statements**  |   132 |           0 | 4–8 (median 8)   | 6–19 (median 14) | 2–5, 4                       | median 8      |      50 |        50 |              0 |
| 4×4 + 2 pillars + shrine, hand up to 12 |    73 |           0 | 6–11 (median 10) | 6–26 (median 18) | 2–9, 5                       | median 10     |      50 |        50 |              0 |
| plus, no shrine                         |   105 |           0 | 4–8 (median 7)   | 5–20 (median 11) | 1–10, 3                      | median 6      |      50 |        48 |              0 |
| plus + shrine + 2 roads                 |    91 |           0 | 3–8 (median 6)   | 3–19 (median 7)  | 1–5, 2                       | median 4      |      50 |        35 |              0 |
| plus + shrine, figures on half the edge |   112 |           0 | 3–8 (median 6)   | 4–16 (median 10) | 1–7, 3                       | median 5      |      50 |        43 |              0 |
| plus + shrine, `apart` not required     |    50 |           1 | 3–8 (median 6)   | 0–18 (median 10) | 0–6, 2                       | median 5      |      28 |        44 |              0 |
| plus + shrine, hand at least 5          |    88 |           0 | 5–8 (median 7)   | 5–18 (median 11) | 1–6, 3                       | median 6      |      50 |        45 |              0 |
| plus + shrine, cap `trial`              |   115 |           0 | 4–8 (median 8)   | 5–23 (median 17) | 1–11, 4                      | median 7      |      50 |        46 |             46 |
| plus + shrine, thinned by the oracle    |   180 |           0 | 4–8 (median 8)   | —                | 1–11, 5                      | median 7      |       — |         — |   15 beyond it |

The rung columns count boards (of 50) whose solve used the rung. "`trial` needed" counts boards the ladder up to
`connect` cannot finish; on the last row, 45 of 50 need more than `connect` and 15 need more than `trial`.

What it says:

- **Three tiles are enough.** Every row made 50 unique boards out of 50 to 180 draws, and in every row but one
  the challenge carries every board (1 of 50 is unique without it when `apart` is not required).
- **Both halves of the core fire.** `apart` on every board (required), and on 28 of 50 without asking; `connect` on
  70% to 100%.
- **No board needs `trial`.** The generator thins with the ladder capped at `connect`, so every kept board is
  finished by it. That costs nothing in draws (82 for 50 boards on the plus, against 180 when thinned by the
  oracle); it costs **hand size**: median 6 tiles against the oracle's 8.
- **Pillars carry the load best.** A pillar face is rim inside the courtyard: a place where a path may end. Two
  pillars and a shrine on a 4×4 hand over 8 tiles of 13 at median (the cap), 10 when the cap is 12, with
  `connect` on every board. The plus with a shrine hands over 6 of 11.
- **Outer roads take load off the challenge but not onto the player**: with two roads the statements fall to a
  median of 2 and `connect` fires on fewer boards (35 of 50), and the hand does not grow.
- **The shrine helps a little**: without it the plus hands over 7 instead of 6, at 105 draws instead of 82.
- **Capping the legend at 5 statements costs 35 draws**: 132 for 50 boards against 97 uncapped on the pillar
  courtyard, about 2.6 draws a board. The kept boards name 4 statements at median and the hand stays at 8.

### Why the oracle's boards defeat `trial`

Thinned against the brute-force count, a board keeps handing over tiles until it reaches the cap of 8, and the
ladder cannot follow: 45 of 50 need more than `connect`, and 15 of 50 more than one supposition (`trial`). Every
stuck board has the full hand of 8. Giving back one tile (fixing one cell to its answer) is often enough: on a
stuck board inspected by hand, fixing a single cell let `trial` finish for most of the cells tried. The cause is
the `connect` bound: an undecided cell is assumed to join whatever any of its options
joins, and with crossroads, bridge and hairpins all still possible that is all four sides, so an undecided cell
counts as a crossroads. With eight undecided cells the bound joins nearly everything and strikes nothing; the
argument only bites once most neighbours are fixed. The fix is in the generator, as above: thin against the
ladder capped at `connect`. It needs no redraws.

## 6. Proposed expert size

| knob      | expert                                                                 |
| --------- | ---------------------------------------------------------------------- |
| courtyard | 4×4 with two pillars and a shrine; plus and ell courtyards for variety |
| figures   | on every edge opening                                                  |
| tile set  | crossroads, bridge, hairpins                                           |
| hand      | up to 8, typically 8 of 13 (4–8)                                       |
| challenge | irreducible grouping, **at most 5 statements** (median 4), ≥1 apart    |
| cap       | `connect`, with `apart` required                                       |

About 14 steps over eight tiles placed, no supposition, at about 2.6 draws a board. A board needing more than five
statements is redrawn. `trial` and the figure tile are master.

## 7. Risks

- **Three tile kinds, four ways to lie.** A cell has at most four options, so the hand's mix (how many of each
  kind) is a big part of the clue. Boards where most of the hand is one kind may read as counting rather than
  routing; not measured.
- **The legend.** Capped at five statements, naming about eight figures. The cap is a redraw, so it holds by
  construction; whether eight named figures still read at a glance is for the playtest.
- **Placement plus turning**, though only the hairpins have a turn that matters.
- **Magic Forest comparison and §4.44's patent search are open.**

## 8. Verdict

**Buildable.** The stub-free set of three makes unique boards at every shape probed, the challenge carries them,
both "connect" and "apart" fire, and no expert board needs a supposition.

## 9. Resolved

- Loose ends: only at the rim. No tile has a dead end.
- The tile set: crossroads, bridge, hairpins (the designer's choice; also every stub-free split there is).
- The challenge is groups, not pair lines.
- The figure tile comes in at master.
- The expert courtyard is the 4×4 with two pillars and a shrine; plus and ell courtyards add variety.
- The legend is capped at five statements at expert; a board that needs more is redrawn.

## 10. Open questions

- Does the three-tile table differ from Magic Forest's box? Not yet compared.
