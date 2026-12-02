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
- **Every tile is open on all four sides.** Tiles differ only in which sides join inside them. So a path never
  ends inside the courtyard: two neighbouring sides always meet. **Loose ends exist only at the rim.** A side
  facing a pillar is rim too.
- Some cells hold fixed tiles. The player holds the rest, one tile per open cell, and places and turns them.
- **A shrine** may stand on one cell: a figure whose path leaves by two or three of the shrine's sides; its
  other sides are stubs. It is the one figure not on the rim.
- **Figures** stand at rim openings. **An outer road** joins two rim openings outside the courtyard.
- **The challenge is groups, never pair lines.** A group statement says "these figures are one network". An
  apart statement says "these two groups are never joined", where a group can be a single figure. A figure in no
  statement is free.
- **The figure tile** (a tile carrying a figure, so placing it moves the figure) comes in at **master**. It is not
  part of expert and is not probed.

## 2. The tile set

Four open sides can be split into joined strands in fifteen ways, which fall into seven shapes up to turning. A
side alone in its strand is a **stub**: it meets the neighbour and goes nowhere inside the tile.

| tile         | strands                  | turns | in our set |
| ------------ | ------------------------ | ----: | ---------- |
| `crossroads` | all four joined          |     1 | yes        |
| `fork`       | three joined + a stub    |     4 | yes        |
| `bridge`     | two straights, apart     |     1 | yes        |
| `hairpins`   | two bends, apart         |     2 | yes        |
| `bend`       | one bend + two stubs     |     4 | yes        |
| `straight`   | one straight + two stubs |     2 | yes        |
| all stubs    | four stubs               |     1 | **no**     |

**Why the set is ours.** It is derived, not copied: it is every way to split four open sides, less the one that
joins nothing. That gives three things a tile can be (a hub, a pair of crossings, a single path with stubs), and
the stub is its own idea: a dead stub still meets its neighbour, so a path can reach a tile and stop at its
edge. The "every side open" rule is the genre; this set and its stubs are our choice. **The probe could not
compare it with Magic Forest's set** (no copy at hand): the designer should check the seven rows above against
the box before art starts. The lean set (crossroads, fork, bridge, hairpins: no stubs) was probed too (§4).

## 3. The rung ladder

`PATH_RUNGS`, cheapest first. The solver keeps, per open cell, the tile-and-turn options still possible. There
is no fitting rung: every side is open, so no tile ever fits worse than another at a seam.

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
4. Move tiles from the courtyard into the hand in random order while the capped ladder still finishes.
5. **Strike whole statements** in random order while it still finishes: an apart statement goes, a group is cut
   back to the one figure an apart statement names. Then drop group members while it still finishes. What is
   left is **irreducible**: no statement can go. It is not proven the smallest possible.
6. Optionally redraw a board whose solve never uses `apart` (`requiresApart`).

The oracle (`countLays`) searches every lay of the hand, cutting a partial lay once it joins an apart pair or a
group can no longer join with every empty cell a crossroads.

## 5. Measured

50 boards per row, full tile set unless named. Every board in every row was unique by the oracle; no seed gave
up. "Bare unique" counts boards still unique with the challenge struck.

| setting                                                          | draws | bare unique | hand           | steps            | statements (min–max, median) | figures named | `apart` | `connect` | `trial` |
| ---------------------------------------------------------------- | ----: | ----------: | -------------- | ---------------- | ---------------------------- | ------------- | ------: | --------: | ------: |
| 3×4 + pillar, cap `connect`                                      |   227 |           1 | 3–8 (median 4) | 0–16 (median 6)  | 0–6, 2                       | median 4      |      34 |        45 |       — |
| ell + shrine + road, cap `connect`                               |   113 |           2 | 3–6 (median 4) | 0–12 (median 5)  | 0–5, 2                       | median 4      |      30 |        43 |       — |
| plus + shrine, cap `connect`                                     |   113 |           4 | 3–6 (median 4) | 0–16 (median 7)  | 0–6, 3                       | median 5      |      35 |        45 |       — |
| 4×4 + 2 pillars + shrine, cap `connect`                          |   122 |           2 | 3–8 (median 5) | 0–15 (median 6)  | 0–6, 2                       | median 5      |      30 |        41 |       — |
| plus + shrine, cap `trial`                                       |   110 |           2 | 3–7 (median 5) | 0–17 (median 8)  | 0–6, 3                       | median 5      |      36 |        46 |      20 |
| plus + shrine, thinned by the oracle                             |   110 |           2 | 3–8 (median 5) | 0–17 (median 7)  | 0–6, 3                       | median 5      |      35 |        46 |      20 |
| plus + shrine, lean set, cap `connect`                           |    70 |           1 | 3–8 (median 5) | 0–16 (median 7)  | 0–7, 2                       | median 4      |      34 |        40 |       — |
| plus + shrine, lean set, thinned by the oracle                   |    69 |           0 | 3–8 (median 6) | 2–22 (median 9)  | 1–8, 3                       | median 5      |      27 |        46 |      37 |
| plus + shrine, figures on every rim opening                      |    50 |           0 | 3–8 (median 6) | 4–22 (median 12) | 2–9, 5                       | median 9      |      41 |        49 |       — |
| plus + shrine, lean set, figures on every opening                |    51 |           0 | 4–8 (median 6) | 5–20 (median 11) | 1–11, 3                      | median 7      |      37 |        47 |       — |
| plus + shrine, cap `connect`, `apart` required                   |   164 |           0 | 3–7 (median 4) | 3–16 (median 8)  | 1–6, 3                       | median 6      |  **50** |        46 |       — |
| **expert**: ell + shrine + road, every opening, `apart` required |    66 |           0 | 3–8 (median 5) | 4–22 (median 10) | 1–8, 4                       | median 8      |  **50** |        48 |       — |
| **expert**: plus + shrine, every opening, `apart` required       |    61 |           0 | 3–8 (median 6) | 4–22 (median 12) | 2–10, 5                      | median 9      |  **50** |        49 |       — |

Rows not shown (the other three shapes under `trial`, and under `apart` required) sit within one tile and one
statement of the plus rows. Rung columns count boards (of 50) whose solve used the rung.

What it says:

- **The challenge now carries every board.** With every side open nothing local decides a tile, so a board is
  unique with the challenge struck only when stock alone settles it (0 to 4 boards of 50, all with a hand of
  identical tiles). Those boards print no statement at all and generation should refuse them; requiring `apart`
  does.
- **Both halves of the core fire.** `connect` on 80% to 98% of boards and `apart` on 60% to 82% without asking;
  requiring `apart` costs 61 to 66 draws for 50 boards once figures stand on every rim opening.
- **`trial` is not needed.** Capped at `connect` the boards are as unique and the hand as big.
- **The board, not the ladder, limits the hand.** Thinning against the oracle gives the same hand (median 5)
  as thinning against the ladder. A courtyard of 11 open cells hands over 4 to 6 tiles; the rest stay fixed.
- **More figures make bigger hands and longer challenges.** Figures on every rim opening raise the hand to median
  6 and the steps to median 12, and the challenge to median 5 statements (2 to 10), naming about 9 figures.
- **The lean set** (no stubs) hands over the same number of tiles with fewer statements (median 3 against 5),
  but the oracle finds boards the ladder up to `trial` cannot finish (8 of 50), so it asks for deeper reasoning.
- **Shapes barely matter** to any of these numbers: the 3×4 with a pillar costs the most draws (227 for 50),
  the plus the fewest.

## 6. Proposed expert size

| knob      | expert                                                  |
| --------- | ------------------------------------------------------- |
| courtyard | plus or ell in a 4×4 box, with a shrine; 0–1 outer road |
| figures   | on every rim opening                                    |
| tile set  | all six                                                 |
| hand      | what generation leaves, median 6 of 11 (3–8)            |
| challenge | irreducible grouping, median 5 statements, ≥1 apart     |
| cap       | `connect`, with `apart` required                        |

About twelve steps over six tiles placed, and no supposition: `trial` is a master rung, with the figure tile.

## 7. Risks

- **A small hand.** Six tiles of eleven is the typical handover; a board with a hand of three is short. A minimum
  hand above 3 costs draws not measured here.
- **Many figures.** About a dozen figures stand on the rim and nine are named. The challenge is symbols, but it is
  a long legend on a phone.
- **Placement plus turning** is two gestures per tile.
- **The tile set check against Magic Forest is open** (§2), as is §4.44's patent search.

## 8. Verdict

**Buildable, with the new tile model.** Every side open makes the challenge carry every board, both "connect"
and "apart" fire, generation is unique at about 1.2 draws a board with `apart` required, and no supposition is
needed at expert.

## 9. Resolved

- Loose ends: only at the rim (every tile open on all four sides).
- The challenge is groups, not pair lines.
- The figure tile comes in at master.

## 10. Open questions

- Does the seven-row tile table (§2) differ from Magic Forest's box? The probe could not check.
- Six tiles or four (with or without stubs)?
- How long may the challenge legend be before it reads as a list?
