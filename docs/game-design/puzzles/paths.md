# Paths (connect these, keep those apart)

Concept doc for the proposed expert family in `PUZZLE_FAMILIES.md` §4.44. Square path tiles fill an irregular
courtyard; figures stand at its edge openings and on a shrine. A challenge names groups of figures that must
share one path network, and pairs of groups that must never join. **The core: connect these, and not those.**

> **Probed, not built.** A generator, a technique solver and a brute-force oracle exist in
> `src/mods/puzzle/game/probes/paths.ts`; there is no UI, no registration and no seed list. Every number below
> comes from `yarn tsx scripts/probeFamilies.ts paths 50` (seeds 1 to 50 per row).

## 1. Rules

- The courtyard is an irregular shape inside a 4×4 box: a **plus** (corners cut), an **ell**, or a 3×4
  rectangle with a **pillar**. Never a plain square.
- Some cells hold fixed tiles. The player holds the rest, one tile per open cell, and places and turns them.
- **A shrine** may stand on one cell: fixed openings on two or three inward sides, a figure on it. It is a
  figure that is not on the edge.
- **Figures** stand at outer sides of the courtyard. **An outer road** joins two outer sides outside the
  courtyard, so a path can leave and come back.
- The challenge, in symbols only: each **group** of figures must share one network; each **apart** pair of groups
  must never join. A figure in no group is free.
- **Where a path may end loose** is the rule this probe tested three ways (§4):
  - `closed`: nowhere. Every open side meets a path, a figure or a road.
  - `inner`: inside the courtyard sides must meet, but a path may run out over the edge.
  - `open`: anywhere.

**The tile set is ours**: straight, bend, tee, bridge (two straights crossing unjoined) and hairpins (two bends
in opposite corners, unjoined). The bridge and the hairpins are the two-network tiles that let "apart" hold
where paths look like they touch. No name, tile, layout or challenge comes from Magic Forest; the shapes are
never its 3×3 and every board is generated.

## 2. The rung ladder

`PATH_RUNGS`, cheapest first. The solver keeps, per open cell, the tile-and-turn options still possible.

| rung      | the move                                                                                                         |
| --------- | ---------------------------------------------------------------------------------------------------------------- |
| `fit`     | a side must be open (or shut) because the neighbour, the shrine, or the edge says so (not under `open`)          |
| `stock`   | every tile of a kind is spoken for, so no other cell takes one; or exactly as many cells can take it as are held |
| `apart`   | this option would join two groups kept apart, given what is already settled                                      |
| `connect` | with this option some group could never join, however the rest is laid                                           |
| `trial`   | lay one option and run the rungs above; if the courtyard breaks, strike it                                       |

`apart` is "hat and frog are on different sides, so a path between them has to pass under a bridge"; `connect`
is "this edge opening leads to the outer road, so it joins the frog's side". A step is one rung striking options
in one cell, so a board's step count is several times its number of tiles.

## 3. Generation

1. Cut the courtyard, place the shrine (if any) and choose which outer sides a path reaches.
2. Fill every other cell with a random tile and turn (a randomised backtracking fill under the rule).
3. Stand figures at the outer sides a path reaches; turn some pairs of them into an outer road.
4. Every network with two or more figures becomes a group; every pair of groups starts as an apart pair.
5. Move tiles from the courtyard into the hand in random order while the capped ladder still finishes, up to the
   hand size. Then strike apart pairs, then group members, while it still finishes.
6. Optionally redraw a board whose solve never uses `apart` (`requiresApart`).

The oracle (`countLays`) searches every lay of the hand into the open cells. It also answers the second
question: **is the board still unique with the challenge struck?** If so, the tiles alone decided it.

## 4. Measured

50 boards per row, 4×4 box. Every board in every row was unique by the oracle; no seed gave up.

| ends     | courtyard                                      | hand | cap       | draws | unique w/o challenge | apart lines kept | steps           | `apart` | `connect` | `trial` |
| -------- | ---------------------------------------------- | ---- | --------- | ----: | -------------------: | ---------------- | --------------- | ------: | --------: | ------: |
| `closed` | 3×4 + pillar                                   | 7–8  | `stock`   |    54 |               **50** | 0                | 16–30 (mean 26) |       0 |         0 |       0 |
| `closed` | ell + shrine + road                            | 6–8  | `stock`   |    87 |               **50** | 0                | 18–31 (mean 26) |       0 |         0 |       0 |
| `closed` | plus + shrine                                  | 5–8  | `stock`   |    59 |               **50** | 0                | 15–31 (mean 26) |       0 |         0 |       0 |
| `closed` | 3×4 + pillar                                   | 8    | `trial`   |    54 |                   15 | 0–2 (mean 0.2)   | 22–35 (mean 28) |       5 |        34 |      18 |
| `closed` | ell + shrine + road                            | 8    | `trial`   |    87 |                   20 | 0–1 (mean 0.1)   | 22–35 (mean 29) |       4 |        28 |      24 |
| `closed` | plus + shrine                                  | 8    | `trial`   |    59 |                    8 | 0–2 (mean 0.3)   | 23–39 (mean 30) |       7 |        36 |      30 |
| `inner`  | 3×4 + pillar                                   | 6–8  | `connect` |    51 |                    1 | 0–1 (mean 0.0)   | 17–33 (mean 26) |       2 |        49 |       — |
| `inner`  | ell + shrine + road                            | 6–8  | `connect` |    55 |                    1 | 0–2 (mean 0.2)   | 17–33 (mean 26) |       7 |        49 |       — |
| `inner`  | plus + shrine                                  | 6–8  | `connect` |    53 |                    0 | 0–2 (mean 0.4)   | 14–35 (mean 26) |      13 |        50 |       — |
| `inner`  | 3×4 + pillar                                   | 7–8  | `trial`   |    51 |                    1 | 0–1 (mean 0.0)   | 18–33 (mean 26) |       1 |        49 |      26 |
| `inner`  | ell + shrine + road                            | 6–8  | `trial`   |    55 |                    1 | 0–3 (mean 0.2)   | 20–38 (mean 29) |       4 |        50 |      40 |
| `inner`  | plus + shrine                                  | 7–8  | `trial`   |    53 |                    0 | 0–1 (mean 0.1)   | 20–42 (mean 28) |       6 |        50 |      36 |
| `open`   | 3×4 + pillar                                   | 5–6  | `trial`   |    51 |                    0 | 0–1 (mean 0.0)   | 6–19 (mean 12)  |       1 |        50 |      10 |
| `open`   | ell + shrine + road                            | 3–6  | `trial`   |    55 |                    0 | 0–1 (mean 0.0)   | 3–21 (mean 13)  |       2 |        50 |      22 |
| `open`   | plus + shrine                                  | 5–6  | `trial`   |    53 |                    0 | 0–1 (mean 0.1)   | 8–22 (mean 14)  |       4 |        50 |      24 |
| `inner`  | plus + shrine, groups may shrink to one figure | 7–8  | `trial`   |    53 |                    0 | 0–3 (mean 0.5)   | 20–38 (mean 28) |      11 |        50 |      39 |
| `inner`  | plus + shrine, **`apart` required**            | 6–8  | `connect` |   165 |                    0 | 1–15 (mean 2.8)  | 13–33 (mean 26) |  **50** |        50 |       — |
| `inner`  | plus + shrine, **`apart` required**            | 7–8  | `trial`   |   209 |                    0 | 1–5 (mean 1.6)   | 20–38 (mean 29) |  **50** |        50 |      43 |

The rung columns count boards (of 50) whose solve used the rung. The hand cap was 8 for `closed` and `inner` and
6 for `open`, where the oracle has no `fit` to prune with; every row reached its cap on nearly every board.

What it says:

- **Unique boards are easy at expert size.** Every row generated 50 of 50, at about one draw a board (three to four with
  `apart` required), with a hand of eight tiles of the eleven open cells.
- **With `closed` ends the challenge is decoration.** Below `apart` (cap `stock`) the ladder finishes every board
  from edge fitting and tile counting alone, and all 150 boards stay unique with the challenge struck: it is a
  pipe puzzle. Even at cap `trial`, 8 to 20 of 50 are. `fit` makes up four fifths of the steps.
- **With `inner` ends the challenge carries the board.** Paths may leave over the edge, so the tiles alone no
  longer decide it: 2 of 150 boards are unique without the challenge, and `connect` fires on 149 of 150.
- **`open` ends work too but make shorter boards**, and the oracle cannot check hands above six without `fit`
  to prune, so `open` costs generation time where `inner` does not.
- **"Keep apart" does not carry a board by itself.** Under every rule the thinning strikes nearly all apart
  pairs (0.0 to 0.5 kept per board) and `apart` fires on 2% to 22% of boards. Striking group members first or
  letting groups shrink to one figure barely moves it. Connecting the groups with exactly the held tiles
  already keeps them apart. **Requiring `apart`** (redraw until the solve uses it) works: `apart` on every
  board, at 3.3 draws a board under cap `connect` and 4.2 under `trial`.
- **`trial` is not needed.** Capped at `connect`, `inner` boards come out just as unique with the same hand
  (mean 7.5 to 7.9 tiles). Allowed, `trial` fires on half to four in five boards, so it is a choice, not a
  necessity: it belongs to a higher tier.
- **Requiring `apart` under cap `connect` lengthens the challenge**: 3 to 21 lines (mean 7.1), because groups
  shrunk to one figure keep many pairwise apart lines. Under `trial` it stays at 3 to 10.

## 5. Proposed expert size

| knob        | expert                                  |
| ----------- | --------------------------------------- |
| rule        | `inner` ends                            |
| courtyard   | plus or ell in a 4×4 box, with a shrine |
| outer roads | 0–1                                     |
| hand        | 8 of 11 open cells, 3 fixed             |
| challenge   | 2–3 groups, at least one apart pair     |
| cap         | `connect`, with `apart` required        |

About 26 rung steps a board over eight tiles placed, and no supposition; `trial` is the master rung. Starter-sized boards (one group, placed tiles) come from
a smaller hand on the same rule.

## 6. Risks

- **The rule decides the family.** `closed` (the classic pipe rule) leaves the challenge unused; the family only
  is "connect these, not those" under `inner` or `open` ends. That is a rules change from §4.44's picture.
- **`apart` has to be forced.** Half the core ("not those") appears only when generation requires it.
- **A long challenge.** With `apart` forced and no `trial`, a board can print up to 21 challenge lines. A cap
  on challenge lines (redraw above it) is the obvious fix, not yet measured.
- **`trial` at master.** Whether a hint can say a supposition in a sentence (P6) is not probed.
- **The figure tile** (§4.44: a tile carrying a figure moves it) is not probed.
- **Placement plus turning** is two gestures per tile; at eight tiles that is a busy board on a phone.
- **IP**: the tile set and shapes are our own and every board is generated, but §4.44's patent check is still
  open.

## 7. Verdict

**Needs a change**, and the change is known. Under `inner` ends with `apart` required, boards generate unique at
about three draws each and use every rung up to `connect`, with `trial` left for master. Under the classic `closed` rule the challenge does not
matter, so the family as pictured in §4.44 would play as a pipe puzzle.

## 8. Open questions

- `inner` ends (paths may run out over the edge) or `open` ends (loose anywhere)? The probe prefers `inner`.
- How many challenge lines may a board print before it reads as a list rather than a picture?
- Should the figure tile come in at expert or later?
