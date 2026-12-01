# Map Colouring (the nomes)

Concept doc for the proposed expert family in `PUZZLE_FAMILIES.md` §4.40. A map of irregular provinces, a few
already painted; paint the rest so no two neighbours share a colour. The board has one answer.

> **Probed, not built.** A generator, a technique solver and a brute-force oracle exist in
> `src/mods/puzzle/game/probes/mapColouring.ts`; there is no UI, no registration and no seed list. Every number
> below comes from `yarn tsx scripts/probeFamilies.ts map 200` and `map-oracle 200` (seeds 1 to 200 per row).

## 1. Rules

- Provinces sharing a border (an edge, not a corner) never share a colour.
- Some provinces are painted; the player paints the rest, from 3 (or 4) colours.
- The board has one answer.

## 2. The rung ladder

`MAP_RUNGS`, cheapest first. Striking the colours a painted neighbour wears is bookkeeping the player does by
looking, never a rung.

| rung      | the move                                                                                                                              |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `touches` | every other colour is already on a neighbour, so this province wears the one left                                                     |
| `squeeze` | two (three) provinces that border each other can only share out two (three) colours, so a province touching all of them wears neither |
| `chain`   | paint one candidate and follow the two rungs above; if the map breaks, that colour is struck                                          |

`squeeze` is §4.40's "a province squeezed between two forced neighbours"; `chain` is "one choice forces a far
one".

## 3. Generation

1. Drop N province seeds on a W×H grid and grow them one free square at a time into a random neighbour's
   province, which gives irregular borders.
2. Paint a random proper colouring; a map that needs more colours than the tier gives is redrawn.
3. Blank provinces in random order while the capped ladder still finishes unaided.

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

## 5. Proposed expert size

Three colours, a 7×7 or 8×8 grid cut into 16 to 22 provinces, about three painted, cap `squeeze`, requiring
at least one `squeeze` (46% to 60% of first draws pass). About 14 to 20 steps.

## 6. Risks

- **One move, repeated.** Most of a board is `touches` after `touches`; this is the "touches two, so the third"
  ceiling §4.40 asked the probe to look past, and the probe did not find much past it.
- **No four-colour tier.** §4.40's "3, then 4" knob does not work on grid maps. Upper tiers need a different
  clue, not more colours.
- **Colour is the whole board**, so colour-blind play needs a pattern or glyph per colour (§4.40 already says so).
- **Maps here are grid-grown.** Hand-drawn or Voronoi maps have fewer triangles and might carry `squeeze`
  and `chain` more often; not probed.

## 7. Verdict

**Needs a change.** Three-colour boards generate unique and fast, but the ladder is mostly one rung, and the
four-colour scaling in §4.40 does not work. Buildable at expert as a three-colour family gated on `squeeze`;
for master and wizard it needs a second clue type before it can scale, for example a count per colour ("four
provinces are blue") or a province pair marked "same colour", which would make `chain` reasoning necessary.
Those are untested ideas.

## 8. Open questions

- Is a board that is mostly `touches` acceptable at expert, given its map is the fresh part?
- Which second clue type (if any) should carry master and wizard?
