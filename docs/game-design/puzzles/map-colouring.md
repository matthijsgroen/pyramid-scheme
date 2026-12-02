# Map Colouring (the nomes)

Concept doc for the proposed expert family in `PUZZLE_FAMILIES.md` §4.40. A map of irregular provinces, a few
already painted; paint the rest so no two neighbours share a colour. The board has one answer.

> **Probed, not built.** A generator, a technique solver and a brute-force oracle exist in
> `src/mods/puzzle/game/probes/mapColouring.ts`; there is no UI, no registration and no seed list. Every number
> below comes from `yarn tsx scripts/probeFamilies.ts map 200`, `map-oracle 200`, `map-expert 200` and
> `map-clues 100` (seeds 1 to N per row).

## 1. Rules

- Provinces sharing a border (an edge, not a corner) never share a colour.
- Some provinces are painted; the player paints the rest, from 3 (or 4) colours.
- The board has one answer.
- From master, a board may print a **second clue** (§5): a count per colour, same-colour pairs, or
  different-colour pairs between provinces that do not touch.

## 2. The rung ladder

`MAP_RUNGS`, cheapest first. Striking the colours a painted neighbour wears is bookkeeping the player does by
looking, never a rung. A different-colour pair is read as a border, so it has no rung of its own.

| rung      | the move                                                                                                                              |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `touches` | every other colour is already on a neighbour, so this province wears the one left                                                     |
| `same`    | two provinces marked "same colour" can only wear what both still can                                                                  |
| `count`   | a colour whose count is used up is struck everywhere else; a colour that needs every open place it can still take takes them          |
| `squeeze` | two (three) provinces that border each other can only share out two (three) colours, so a province touching all of them wears neither |
| `chain`   | paint one candidate and follow the rungs above; if the map breaks, that colour is struck                                              |

`squeeze` is §4.40's "a province squeezed between two forced neighbours"; `chain` is "one choice forces a far
one".

## 3. Generation

1. Drop N province seeds on a W×H grid and grow them one free square at a time into a random neighbour's
   province, which gives irregular borders.
2. Paint a random proper colouring; a map that needs more colours than the tier gives is redrawn.
3. With a second clue, print it in full (every colour's count, or every same / different pair of provinces that
   do not touch).
4. Blank provinces in random order while the capped ladder still finishes unaided, then strike clue items the
   same way.
5. Refuse a board whose solve does not use every required rung (`requires`).

The oracle (`countColourings`) is a plain backtracking count; `map-oracle` thins against it instead of the
ladder, to see whether the ladder is what limits the board.

## 4. Measured

200 boards per row. Every board in every row was unique by the oracle.

**Three colours**

| grid, provinces | 3-colourable draws | cap       | givens         | steps             | `squeeze` boards / uses | `chain` boards / uses |
| --------------- | -----------------: | --------- | -------------- | ----------------- | ----------------------- | --------------------- |
| 6×6, 12         |                58% | `touches` | 2–6 (mean 3.0) | 6–10 (mean 9.0)   | —                       | —                     |
| 6×6, 12         |                    | `chain`   | 2–7 (mean 2.8) | 6–13 (mean 9.6)   | 55 / 76                 | 7 / 8                 |
| 7×7, 16         |                46% | `touches` | 2–8 (mean 3.3) | 8–14 (mean 12.7)  | —                       | —                     |
| 7×7, 16         |                    | `squeeze` | 2–8 (mean 3.1) | 8–18 (mean 13.6)  | 92 / 146                | —                     |
| 7×7, 16         |                    | `chain`   | 2–8 (mean 3.1) | 8–18 (mean 13.7)  | 91 / 144                | 6 / 8                 |
| 8×8, 22         |                29% | `touches` | 2–7 (mean 3.8) | 15–20 (mean 18.3) | —                       | —                     |
| 8×8, 22         |                    | `squeeze` | 2–6 (mean 3.4) | 16–26 (mean 19.9) | 119 / 252               | —                     |
| 8×8, 22         |                    | `chain`   | 2–6 (mean 3.3) | 16–28 (mean 20.1) | 118 / 247               | 19 / 33               |

**Four colours**

| grid, provinces | cap     | givens            | steps           | `touches` boards | `squeeze` boards |
| --------------- | ------- | ----------------- | --------------- | ---------------- | ---------------- |
| 6×6, 12         | `chain` | 5–12 (mean 9.7)   | 0–9 (mean 2.4)  | 137              | 2                |
| 7×7, 16         | `chain` | 6–16 (mean 12.0)  | 0–11 (mean 4.0) | 172              | 3                |
| 8×8, 22         | `chain` | 10–22 (mean 15.6) | 0–14 (mean 6.4) | 192              | 2                |

Thinning against the oracle instead of the ladder gives the same numbers at 7×7 for both colour counts (three:
givens mean 3.1; four: mean 12.0). **The ladder is not what limits the boards; the maps are.**

What it says:

- **Three colours make a board from about three painted provinces.** Grid maps are full of triangles (three
  provinces around a corner), and a painted pair on a triangle forces the third, so `touches` floods the map.
  The board is a long chain of the same one move.
- **The ladder past `touches` is thin.** `squeeze` turns up in 46% (7×7) to 60% (8×8) of boards when allowed,
  one or two uses each; `chain` in 3% to 10%. The same number of givens either way, so the harder rungs do not
  buy a sparser board, they replace a few `touches` steps.
- **Four colours do not make a puzzle on these maps.** One answer needs three quarters of the map painted, and 4%
  (8×8) to 31% (6×6) of the boards need no move at all. Grid maps have too many four-colourings.
- **Three-colourability costs redraws**: from 58% of draws at 6×6 down to 29% at 8×8. Cheap, but a real
  generation cost at bigger maps.

**The expert setting** (three colours, `squeeze` required, cap `squeeze`):

| grid, provinces | draws for 200 | givens         | steps             | `squeeze` boards / uses |
| --------------- | ------------: | -------------- | ----------------- | ----------------------- |
| 7×7, 16         |           967 | 2–6 (median 3) | 11–18 (median 15) | 200 / 322               |
| 8×8, 22         |          1213 | 2–7 (median 3) | 16–26 (median 21) | 200 / 422               |

The draws include the maps that are not three-colourable. A draw takes milliseconds, so five or six a board is
cheap.

## 5. A second clue for master and wizard

100 boards per row on a 7×7 grid with 16 provinces, cap `chain`. The clue is printed in full, then the givens and
then the clue items are thinned. "Clue items" is what is left: printed counts, or marked pairs. Every board was
unique by the oracle, and every row drew the same maps as the plain rows above (117 redraws for three colours,
none for four).

| colours | clue                   | givens           | clue items       | steps             | `same` | `count` | `squeeze` | `chain` |
| ------: | ---------------------- | ---------------- | ---------------- | ----------------- | -----: | ------: | --------: | ------: |
|       3 | none (from §4)         | 2–8 (mean 3.1)   | —                | 8–18 (mean 13.7)  |      — |       — |       46% |      3% |
|       3 | count per colour       | 0–6 (median 1)   | 0–2 (median 1)   | 10–36 (median 20) |      — |     62% |       88% | **85%** |
|       3 | same-colour pairs      | 2                | 0–5 (median 1)   | 14–19 (median 15) |    78% |       — |       47% |      3% |
|       3 | different-colour pairs | 2                | 0–7 (median 2)   | 14–19 (median 15) |      — |       — |       57% |      5% |
|       4 | none (from §4)         | 6–16 (mean 12.0) | —                | 0–11 (mean 4.0)   |      — |       — |        2% |      0% |
|       4 | count per colour       | 0–7 (median 3)   | 1–3 (median 2)   | 10–52 (median 25) |      — |    100% |       60% | **72%** |
|       4 | same-colour pairs      | 3                | 4–13 (median 10) | 13–25 (median 17) |   100% |       — |        0% |      0% |
|       4 | different-colour pairs | 3–16 (median 3)  | 0–16 (median 12) | 0–21 (median 13)  |      — |       — |       45% |     16% |

What it says:

- **A count per colour carries both.** With three colours it cuts the givens from three to one and makes
  `chain` appear on 85% of boards (against 3% without). With four colours it cuts the givens from twelve to three,
  with only two or three printed counts, and gives the longest, deepest boards measured: median 25 steps,
  `count` on every board and `chain` on 72%.
- **Same-colour pairs make four colours unique, but as a different puzzle.** Three givens (the fewest that fix
  four colours) and about ten marked pairs; every board is solved by copying colour along pairs (`same`), and
  `squeeze` and `chain` vanish. With three colours they add little: one pair, two givens, the same ladder as
  before.
- **Different-colour pairs behave like extra borders**, which is what they are. They need about twelve marked
  pairs to make four colours unique, some boards keep every province painted, and with three colours they swap one
  given for about two pairs and leave the ladder as it was.
- **The colour symmetry sets a floor** for the pair clues: k − 1 givens of different colours (two for three
  colours, three for four), because pairs never say which colour is which. Counts break that symmetry themselves,
  which is how a three-colour board can open with nothing painted.

## 6. Proposed sizes

**Expert** (taken as proposed): three colours, a 7×7 or 8×8 grid cut into 16 to 22 provinces, about three
painted, cap `squeeze`, `squeeze` required. About 15 to 21 steps. **Playtest point:** most of the board is still
`touches`; whether that reads as a puzzle or a colouring-in is for the playtest to say.

**Master**: three colours with counts per colour, cap `chain`, about one painted province and one printed count.
**Wizard**: four colours with counts per colour, about three painted and two or three counts.

## 7. Risks

- **One move, repeated at expert.** The playtest point above.
- **`chain` is a supposition.** With counts it is the common rung at master and wizard; whether a hint can say
  it in a sentence (P6) is not probed.
- **Colour is the whole board**, so colour-blind play needs a pattern or glyph per colour (§4.40 already says so).
  A printed count needs the same glyph.
- **Maps here are grid-grown.** Hand-drawn or Voronoi maps have fewer triangles and might carry `squeeze`
  and `chain` more often; not probed.

## 8. Verdict

**Buildable.** Expert as proposed (three colours, `squeeze` required), steered by playtest. Master and wizard
scale by **a count per colour**, which makes four colours unique from three painted provinces and brings
`chain` onto most boards. Same-colour and different-colour pairs do not carry the upper tiers.

## 9. Resolved

- Expert: three colours, 16 to 22 provinces, `squeeze` required, steered by playtest.
- The second clue for master and wizard is probed: counts per colour carry, pairs do not.
