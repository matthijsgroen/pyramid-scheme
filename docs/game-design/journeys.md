# Journeys — what each one is made of, and what would dress it

One section per difficulty, one row per journey: how many pyramids it strings together, how many puzzle
rooms that comes to, whether it sprawls, and what it wears. The point of the tables is §9 — **which gaps,
if filled, would let each journey's puzzles look like the story it is named after.**

Two sources sit behind them and they answer different questions. **Shape** — how many pyramids, whether the
tier may sprawl, what the site asks for — is authored in `src/worldGen/spec/*.ts` and holds until someone
edits it. **Counts** — floors and puzzle rooms — are read off the baked world in
`src/data/generatedWorld.ts` and move whenever it is re-cut; `yarn world-info` prints those two columns
live, so the numbers here are a snapshot to read, not a thing to keep true by hand.

## 1. How to read the tables

- **Pyramids** — how many pyramid sites the journey strings together. A tomb is a single site, so its row
  counts floors instead.
- **Floors** — floors across all of those sites.
- **Rooms** — puzzle rooms along every path, main and side. This is `yarn world-info`'s `puzzles` column: a
  room with an encounter in it, whether that encounter is a puzzle or a trap.
- **Sprawl** — floors built broad rather than tight, out of the journey's total (§3).
- **Wears** — the role and the ambience the spec authors for this journey.
- **Its story asks for** — read off the journey's own name and description. **A `role` in `code` exists
  today**; anything in plain text is a brief with nothing behind it yet, and "no role fits" means the whole
  story is one.
- **If restricted to it** — how often one family would come back if the journey drew only from that role's
  pool: `sections ÷ pool size`, against the 4.8× bar (§10). It is the cost of dressing the journey outright,
  and the reason most of them prefer instead. "pool of 3" means the pool is under the four-family floor
  `rolePools.verify.ts` enforces, so restricting is refused whatever the ratio.

## 2. The role is the place, the theme is the hour

`docs/instructions/puzzle-screens.md` §2 is explicit about which of the two answers what:

| What arrives | Authored as          | The question it answers                      |
| ------------ | -------------------- | -------------------------------------------- |
| `ctx.role`   | `encounter: "trade"` | **Which place is this?**                     |
| `ctx.theme`  | `theme: "night"`     | **What is it like right now?** hour, weather |

**Dressing a journey is authoring its role.** A role does three things at once: it narrows the pool to the
families that serve that place, it tells each of them which of its own faces this room is, and it furnishes
the rooms themselves — the site map draws a trade wing's amphorae and a funerary wing's coffin out of the
rank's own prop pool (`worldGen/dressingRoles.ts`, and docs/game-design/spritesheet-renderer-prep.md). The same
constellation board is a star map for `sky`, a haul road for `trade`, a waterworks for `water` — and no
site ever names a skin, which is what lets one authored word work across families that have never heard of
each other. `theme` layers the hour onto whatever the role picked; it does not replace it. A trade pyramid
that came out looking like a waterworks would be this going wrong.

So the question for a journey is **which role its story wants, and whether every family in that pool has a
face for it.** That second half is a property of the pool rather than of the journey, and it is the whole
map of what is missing:

| Role                    | Families in the pool                                                  | Read as the place | Look different |
| ----------------------- | --------------------------------------------------------------------- | ----------------- | -------------- |
| `water` / `agriculture` | canisters, constellation, hidato, procession, star battle, twin stars | 6 of 6            | **6 of 6**     |
| `funerary`              | balance scale, canisters, constellation, hidato, procession, sudoku   | 6 of 6            | 5 of 6         |
| `sky`                   | constellation, eclipse, lightbeam, star battle, twin stars            | 5 of 5            | 0 of 5         |
| `trade`                 | balance scale, canisters, constellation, procession, rush hour        | 5 of 5            | 4 of 5         |
| `scribe`                | canisters, hidato, sudoku                                             | 3 of 3            | **3 of 3**     |
| `light`                 | canisters, eclipse, lightbeam                                         | 3 of 3            | **1 of 3**     |
| `cosmos`                | procession                                                            | 1 of 1            | 1 of 1         |
| `judgement`             | balance scale                                                         | 1 of 1            | 1 of 1         |
| `logistics`             | —                                                                     | —                 | —              |

**Canisters (§4.28) is in six of those pools**, which no other family comes near — measuring an exact
amount out of vessels that do not divide evenly is the river's act, and the granary's, the lamp room's, the
cellar's, the embalming table's and the scriptorium's alike. It is also the family that gave `light` its
first face at all, and the only one that tells `water` from `agriculture`.

**The two columns are different questions and they must not be collapsed.** _Read as the place_ is whether
a journey can be carried at all — a star battle board is stars on a dark ground whether or not anyone
authored `sky`, and its own skin file calls that "the plainest possible face for the `sky` pool". _Look
different_ is whether authoring the role visibly changes anything. Collapsing them into one "has a face"
count reports `sky` and `light` as empty, which would deny that five families can carry a night journey
and that a family named lightbeam can serve `light`.

Four readings of that table before authoring anything:

- **`agriculture` and `scribe` are fully dressed.** Every family in those pools has a face of its own, so
  one authored word changes every room it reaches. `water` is too, except rush hour and balance scale: they
  joined it so the ibis journey (`junior_1`) is not six families over three pyramids, and wear their default.
- **Bare-number boards belong to every theme.** Sudoku, futoshiki and sumplete read as no place in
  particular, so they carry every themed role (`EVERY_THEME` in `familyMeta.ts`) and no themed journey runs
  short of variety. They are dressed in colour alone (`app/numberFaces.ts`, one palette shared by all three): the Nile for
  `water`, lamplight for `light`, lapis and gold for `judgement`, plain stone elsewhere.
- **But a pool has to clear four members before a journey may restrict to it** (`rolePools.verify.ts`), and
  two sit one short: `scribe` and `light` are at three. `trade` was the third and procession closed it at
  four. The short pools can still be PREFERRED — the `["<role>", "puzzle"]` form of §10 skips the floor by
  design — they just cannot be the whole pool a pyramid draws from.
- **`cosmos` exists now and holds one family.** It is the role `wizard_4` wants and nothing served; a face
  is cheap for procession (six signs and six names) and expensive for everyone else, so the other three
  members are the open question rather than the first one.
- **`sky` is already dressed, which is why it changes nothing.** Five families read as a night sky before
  anyone asks — it is constellation's default face, star battle's and twin stars' too, and eclipse's pair
  hangs in one. So a `sky` room draws what an unauthored room draws: asking for it narrows the pool without
  changing the look. That is a full pool to carry a star journey and an empty one to make it look new, and
  `junior_4` is the proof of both — authored `sky`, and its look comes from `night`.
- **`light` has a face now, and it is canisters'.** Oil measured out for the lamps is what a light this
  deep underground runs on. Eclipse and lightbeam still read as light sources without dressing as one, so
  the pool is 1 of 3 — the first face it has ever had, and the gap §9 ranked is half closed.
- **`logistics` is an empty pool.** Constellation maps it to its causeway, but no family carries the tag,
  so a site authoring it would find nobody. `trade` is the word that works — and balance scale owes that
  pool an answer, since a scale weighing goods either reads as a market or the tag should go.
- **A tomb has no faces, and is exempt from all of this.** A tomb's rooms are tableau and the fez shop,
  so no role or ambience reaches one — but that is not a gap to fill. Tableau's own screen is mid-redesign
  (`puzzles/tableau.md` §10.5), so a face drawn for it now would be drawn on something about to move.
  Tombs are out of scope until that settles; the rows below carry them for their shape only.

### The ambience axis is thinner than it looks

`night` is the only ambience that exists, and it lands properly on one family. Eclipse swaps its
sun-and-moon pair for a star and a dark sky. Constellation layers night onto whichever face the role
picked — but its default face is already a night sky, so it carries no night variant at all: a night room
that asked for no role of its own draws, in constellation, exactly what an unthemed room draws. Night
therefore shows on constellation over `causeway` and `irrigation`, and nowhere else.

The other families read `night` as nothing-said, each with its own `UNSPOKEN` list filtering the word out of
a skin lookup it should never have entered. A second ambience — dusk, lamplight, a sandstorm — is that many
files of editing today, where **an overlay per face**, the way constellation already does it, would be
additive.

**An ambience reaching only some families is the expected outcome, not a shortfall.** It layers on a place,
and plenty of places have nothing to say about the hour — a granary at night is a granary. So the count to
watch is not how many families answer, but whether the ones a journey actually draws do.

### Face names are not authoring vocabulary

Every family's skin table is keyed by its own private names — `irrigation` and `causeway` for
constellation, `channel` and `scribe` for hidato, `papyrus` for sudoku, `fields` for star battle. A theme
naming one of them wins outright, which is what makes **every face reachable in the puzzle lab, where only
a theme can be picked**. That override is the lab's affordance and not an authoring path: reaching a face
by its private name dresses the one family that happens to use that word and leaves its neighbours on
their defaults, which is the half-success the role exists to prevent. `irrigation` and `channel` are one
place under two words; so are `scribe` and `papyrus`. Author the role and the question never comes up.

## 3. Sprawl — the broad floor

`packing` is how much floor a level is given for the rooms it has to hold; above the default 0.1 the layout spreads
out rather than packing tight. The tiers set it as a chance rather than a fact: **expert, master and wizard
carry `packingChance: 0.25` at `packingWhenHit: 0.16`**, and starter and junior carry none, so the first two
tiers never sprawl at all. Junior authors `packing: 0.2` on the whole tier instead, one widening above the
default 0.1, so its floors have the free corridor its pass-through chambers stand on.

Two places author it outright. `expert_4` gives its 2nd and 4th pyramids `packing: 0.2` — the tier that first
brings floor keys onto the open main path, and a broad floor is somewhere to hide a key. And a tomb
resolves the roll once for the whole site, so a tomb comes out sprawling on every floor or on none, where a
pyramid picks up a floor or two.

Packing is an intention the layout search prefers, never a refusal. A baked pin below its authored packing is
searched again. The bake tries every seed at the authored packing first, then raises it in small steps, closest first, and last takes the runtime's own carve; a floor that
only carves at a raised packing or on that last carve ships, as long as it meets the hard layout criteria (it carves,
its locks walk sound and hold a puzzle on the way, no dead region, no bare stub). A floor no layout can satisfy fails
the bake on the criterion, never on its packing. So "sprawl" here is what the author asked for; the baked floor can be
broader, never tighter.

## 4. Starter

| Journey                              | Pyr | Rooms | Sects | Sprawl | Wears   | Its story asks for                  | If restricted to it |
| ------------------------------------ | --- | ----- | ----- | ------ | ------- | ----------------------------------- | ------------------- |
| `starter_1` Dawn at the Sphinx       | 2   | 13    | 8     | —      | —       | dawn · weathered sandstone          | no role fits        |
| `starter_2` Papyrus Merchant's Route | 2   | 21    | 13    | —      | `trade` | `scribe` / `trade` · market · reeds | **3.3× — authored** |
| `starter_3` Temple of Bastet         | 4   | 26    | 16    | —      | —       | `light` · offering table · cat      | 5.3× — pool of 3    |
| `starter_4` Scribe's Academy         | 4   | 29    | 19    | —      | —       | `scribe` · schoolroom ostraca       | 6.3× — pool of 3    |

| Tomb                                               | Floors | Rooms | Sprawl | Wears | What its story asks for  |
| -------------------------------------------------- | ------ | ----- | ------ | ----- | ------------------------ |
| `starter_treasure_tomb` Forgotten Merchant's Cache | 4      | 8     | —      | —     | cellar · crates and jars |

The Scribe's Academy is the one journey that could be dressed this afternoon:

```ts
journey("starter_4").pyramid("1-4", { encounter: ["scribe", "puzzle"] })
```

`scribe` draws hidato and sudoku and both have a face — a reed-pen register and a papyrus sheet — so a room
drawn for it comes out written on. Restricting to the pair would be too much of them: the academy has 19
sections and the pool has two families, which is 9.5 turns each against the 6.3 the game's least varied
journey already ships (§10). So `puzzle` rides along to re-admit everyone, and the two that can dress do.

The papyrus route wants `scribe` for the first half of its name and `trade` for the second, and both are
now dressed enough to mean something: canisters measures ink for one and wine for the other. What stops
either being restricted to is the pool — three members each, one short of the floor (§2) — so the route
prefers rather than restricts.

**And the Temple of Bastet stopped being a brief.** Lamplight was plain text in this table for as long as
`light` had no face at all; canisters measuring oil for the lamps is that face, so the cat's temple can now
ask for the role by name.

## 5. Junior

| Journey                             | Pyr | Rooms | Sects | Sprawl | Wears                   | Its story asks for             | If restricted to it |
| ----------------------------------- | --- | ----- | ----- | ------ | ----------------------- | ------------------------------ | ------------------- |
| `junior_1` Sacred Ibis Migration    | 3   | 24    | 17    | —      | `water`                 | marsh · flood                  | **2.8× — authored** |
| `junior_2` Valley of the Artisans   | 4   | 38    | 22    | —      | —                       | `trade` · workshop · pigment   | 5.5× — over the bar |
| `junior_3` Temple of Thoth          | 4   | 45    | 25    | —      | —                       | `scribe` · moonlight · archive | 8.3× — pool of 3    |
| `junior_4` Lighthouse of Alexandria | 5   | 47    | 28    | —      | `light`+`sky` + `night` | beacon · quay                  | **4.7× — authored** |

| Tomb                                        | Floors | Rooms | Sprawl | Wears | What its story asks for |
| ------------------------------------------- | ------ | ----- | ------ | ----- | ----------------------- |
| `junior_treasure_tomb` Noble's Hidden Vault | 6      | 25    | —      | —     | treasury · wax seals    |

**`junior_4` is the only dressed journey in the world**, and it is authored right: `encounter: ["light",
"sky"]` with `theme: "night"`, covering the whole pyramid, side paths and trapped ones included — half a
themed pyramid reads as an accident. A lighthouse is a light in the sky, so it asks for both places.

**The list widens the pool, and that is the point of the second word.** `light` is not a subset of `sky`:
canisters carries `light` and not `sky`, so `["light", "sky"]` draws from nine families where `sky` alone
draws from eight, the bare-number boards included.

`light` is written FIRST because the resolver takes the first role that offers a face of its own, and every
family here answers `sky` with its default (§10). Canisters is the one with a `light` face — oil measured
out for the lamps — and `light`-first is what makes the lighthouse reach for it. Eclipse and lightbeam
still read as light sources without dressing as one, which is the remaining half of the beacon.

Thoth is the god of writing and the moon, and the two asks split the same way: `scribe` dresses all three
of its families now, though the pool is one member short of being restrictable — while a moonlit board
would be a second ambience, colder than night and lit from one side rather than unlit.

## 6. Expert

| Journey                          | Pyr | Rooms | Sects | Sprawl               | Wears | Its story asks for                   | If restricted to it  |
| -------------------------------- | --- | ----- | ----- | -------------------- | ----- | ------------------------------------ | -------------------- |
| `expert_1` Valley of the Kings   | 4   | 84    | 37    | 2/7                  | —     | `funerary` · necropolis · torchlight | 6.2× — over the bar  |
| `expert_2` Karnak Temple Complex | 4   | 83    | 35    | 1/6                  | —     | hypostyle columns · solar · festival | no role fits         |
| `expert_3` Nile Delta Expedition | 5   | 107   | 42    | 1/7                  | —     | `water` · delta marsh · crocodile    | 7.0× — over the bar  |
| `expert_4` Pyramid of Djoser     | 5   | 99    | 41    | 2/7 (`packing: 0.2`) | —     | `trade` · terraces · building site   | 10.3× — over the bar |

| Tomb                                          | Floors | Rooms | Sprawl | Wears | What its story asks for |
| --------------------------------------------- | ------ | ----- | ------ | ----- | ----------------------- |
| `expert_treasure_tomb` High Priest's Treasury | 4      | 21    | —      | —     | relic sanctum · incense |
| `expert_treasure_tomb_b` Inner Sanctum        | 4      | 20    | 4/4    | —     | sealed holy of holies   |

**The Nile Delta expedition is the one journey whose change is already written down.** The spec carries the
line that would author it — `journey("expert_3").pyramid("1-5", { encounter: "water" })` — and the reason it
has not been pulled: the `water` pool draws its families across the journey and every one of them has a
face, so the paper half is settled. What the spec's own line does not settle is the mode. Forty-two
sections over six families is 7.0 turns each, past the 4.8 bar (§10), so the delta wants
`["water", "puzzle"]` and a thumb on the scale rather than the restriction as written.

The crocodile is already a trap family; a crocodile _face_ would be the delta's water dressed as something
that bites.

Djoser is a building site, which is exactly constellation's causeway — and canisters has since joined the
`trade` pool with a merchant's cellar, so two of its three families dress now. Balance scale is the one
left, and a scale is a market instrument: it is the clearest argument in the tier for giving it a second
face. The pool being three also means Djoser prefers rather than restricts (§10).

`expert_4` is also where sprawl stops being a coin toss: two of its five pyramids are authored broad
because the tier puts a coloured key on the open main path, and a broad floor is somewhere to hide one.

## 7. Master

| Journey                          | Pyr | Rooms | Sects | Sprawl | Wears                 | Its story asks for                 | If restricted to it |
| -------------------------------- | --- | ----- | ----- | ------ | --------------------- | ---------------------------------- | ------------------- |
| `master_1` Great Pyramid of Giza | 4   | 83    | 43    | 1/8    | `["trade", "puzzle"]` | `sky` · grand gallery · star shaft | **8.6× — prefers**  |
| `master_2` Book of the Dead      | 5   | 121   | 50    | 1/10   | —                     | `judgement` · scroll · judgement   | 8.3× — authored     |
| `master_3` Curse of the Pharaohs | 5   | 125   | 53    | 1/10   | —                     | `funerary` · omen · dust and decay | 8.8× — authored     |
| `master_4` Tomb of Nefertari     | 5   | 109   | 47    | —      | —                     | `funerary` · fresco · queen's blue | 7.8× — authored     |

| Tomb                                    | Floors | Rooms | Sprawl | Wears | What its story asks for    |
| --------------------------------------- | ------ | ----- | ------ | ----- | -------------------------- |
| `master_treasure_tomb` Hall of Ma'at    | 5      | 30    | —      | —     | weighing hall · feather    |
| `master_treasure_tomb_b` Hall of Osiris | 5      | 30    | 5/5    | —     | underworld green · rebirth |

**Giza wears `["trade", "puzzle"]` even though its brief above says `sky`, and the brief is not wrong.**
Star shafts and a grand gallery are exactly what the pyramid is famous for — but every family in the `sky`
pool declares `["default"]` for it (§2), so preferring `sky` weights nothing and dresses nothing: the column
above reads 0 dressed for a reason. `trade` is the pool that can actually put a face in the room, and the
Great Pyramid was a building site supplied by haul roads and sledges before it was an observatory. When a
`sky` family draws a sky face of its own, this is the journey to revisit.

The Book of the Dead is the strongest `scribe` case above starter: a funerary scroll is a written surface
and both families in the pool can draw one. Its other word is **judgement**, and that is the balance scale
without a single rule changed — a heart in one pan, a feather in the other (§9). A curse is the tier's ambience case rather than a role one —
`night` over it would land on its eclipse rooms and leave its constellation rooms exactly as they are
(§2), which is why the ambience axis needs overlays before it needs more names. Nefertari's tomb is the
most decorated in Egypt and asks for the one thing no board here does: colour laid on plaster, blues and
ochres rather than ink on a ground.

## 8. Wizard

| Journey                          | Pyr | Rooms | Sects | Sprawl | Wears | Its story asks for                   | If restricted to it |
| -------------------------------- | --- | ----- | ----- | ------ | ----- | ------------------------------------ | ------------------- |
| `wizard_1` Ra's Solar Journey    | 4   | 135   | 41    | 1/12   | —     | `funerary` · duat · barque · serpent | 6.8× — authored     |
| `wizard_2` Secrets of the Sphinx | 5   | 177   | 53    | 2/15   | —     | buried sand · riddle · excavation    | no role fits        |
| `wizard_3` Chamber of Ma'at      | 6   | 207   | 63    | 2/18   | —     | `judgement` · scales · feather       | 10.5× — authored    |
| `wizard_4` Eternal Pyramid       | 6   | 207   | 63    | 1/18   | —     | `cosmos` · void · gold · infinity    | 63× — pool of 1     |

| Tomb                                            | Floors | Rooms | Sprawl | Wears | What its story asks for                              |
| ----------------------------------------------- | ------ | ----- | ------ | ----- | ---------------------------------------------------- |
| `wizard_treasure_tomb` Vault of the Gods        | 4      | 28    | 4/4    | —     | divine vault                                         |
| `wizard_treasure_tomb_b` Realm of Cosmic Forces | 4      | 28    | —      | —     | life · death · chaos · wind, per its own description |
| `wizard_treasure_tomb_c` Throne of Eternity     | 4      | 28    | —      | —     | throne · endless hall                                |

Ra's journey is the one narrative in the catalogue that is literally about night, and it wants more than a
dark board: a boat crossing a river of it, with a serpent in the way. The two 6-pyramid journeys are the
largest things in the game at 207 rooms each, and they part company on what they ask for. Ma'at is
judgement, and the Chamber names the scales and the feather outright — the balance scale's own mechanic,
which puts `wizard_3` in the funerary cluster (§9) as the largest single journey any of it would reach.
Only the Eternal Pyramid asks for somewhere that is not Egypt at all: the void beyond the sky.

## 9. The gaps, and what filling each one buys

Two severities, and they are not the same job. **No family serves the place** — nothing can carry the
journey, and the fix is a role plus the families to fill it. **Every family serves it but none looks
different** — the journey is carryable today and authoring it changes nothing visible, so the fix is a
face. Ranked by the rooms it would reach, since one built for a cluster pays for itself across a tier and
one built for a single pyramid does not.

| Gap                                         | Reaches                                                                | Rooms | What it takes                                                                                                                                                                                                                 |
| ------------------------------------------- | ---------------------------------------------------------------------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A `funerary` role** — **BUILT**           | `expert_1`, `master_2`, `master_3`, `master_4`, `wizard_1`, `wizard_3` | 781   | Done: four faces, six journeys authored, no new generator. What is left is the SHARE — see §10's prefer mode.                                                                                                                 |
| **Three more families for `cosmos`**        | `wizard_4`                                                             | 207   | The role EXISTS now and holds one member: procession's night face, decans crossing the sky. Three more carriers and `wizard_4` can restrict to the story it is named after.                                                   |
| **A warm-light ambience**                   | `starter_3`, `junior_3`, `expert_1`, `master_4`                        | 264   | Overlays per face rather than a new skin per family. Four briefs — lamplight twice, torchlight, moonlight — asking for one thing.                                                                                             |
| **A fourth family for `scribe` or `light`** | `starter_2`, `starter_4`, `junior_3`, `expert_4`                       | 187   | Both pools sit at three, one short of the floor a journey must clear to restrict to a role (§2). A tag on an existing family is the whole of it. `trade` is closed — procession (PUZZLE_FAMILIES §4.29) is its fourth member. |
| **`light` faces for eclipse and lightbeam** | `junior_4`                                                             | 47    | Canisters gave the pool its first face; these two still read as light sources without dressing as one. Lightbeam has no skin system at all, so it is two jobs.                                                                |

Read together:

- **Two roles are ready and six journeys want them.** `water` and `scribe` dress every family in their
  pools, and between them they fit `starter_2`, `starter_4`, `junior_1`, `junior_3`, `expert_3` and
  `master_2`. Two of those are one authored line each and nothing is stopping them.
- **The gaps are in the pools and in the roles, never in the names.** A second word for a place that
  already has one buys nothing; a face for a family that has none is what makes authoring the role show.
- **Only `wizard_4` is blocked on a place nothing can carry.** Every other story either has a pool that
  already reads as its place, or — the funerary cluster — has built families whose mechanics fit.
- **The binding constraint has moved from faces to POOL SIZE.** `scribe`, `trade` and `light` are all
  dressed as far as they go and all stuck at three members, so no journey may restrict to them. One tag on
  one existing family unblocks each.
- **Half the catalogue asks for something funerary or cosmic**, and those are the two things no role
  serves. That is where new families should be pointed — and a mechanic still has to hold up on its own
  first (`PUZZLE_FAMILIES.md`): a dress is not a reason to build a puzzle, but a puzzle looking for a home
  may find one here.
- **Sprawl is a tier property, not a journey one** — the only journey authored broad is `expert_4`, and it
  is authored for a mechanic rather than for a look.

### The funerary pool is already in the catalogue

It is the cheapest big thing here because nothing needs inventing — four built families fit the place on
their own mechanics, and `PUZZLE_FAMILIES.md` §11.1 already names three of them under **Tomb / Burial
Logic**:

- **Balance scale** — the catalogue titles it _"§4.2 Balance scale (weighing of the heart)"_, which is what
  the family was before `trade` was attached to it. A heart in one pan against a feather in the other is
  exactly what the mechanic does, and it is the same room `master_2` asks for as "judgement" and `wizard_3`
  as "scales · feather of truth". No family in the game has a closer fit between its rules and a myth —
  and the fit goes all the way down, because **the unknowns are already symbols a face may choose**. The
  generator's own note says any distinguishable set works, since the solver never reads a glyph; its pool
  is Egyptian already and the feather is in it. So the funerary face is not a dress over the board, it is
  the thing the player is solving for: what does the heart weigh.
- **Sudoku** — §11.1's "Glyph Latin-square" is this family (§4.8, shipped as §4.26), and it already draws
  hieroglyphs rather than figures. Its funerary face is signs cut into a wall instead of inked on papyrus.
- **Hidato** — §11.1 already reads its comb as "a honeycomb of sealed chambers".
- **Constellation** — an Egyptian tomb ceiling is a painted starred sky, and Nefertari's is the famous one.
  That face is also `master_4`'s own brief, which asks for a fresco in queen's blue.

**Four is exactly the floor `rolePools.verify.ts` enforces**, so the role becomes authorable the moment the
fourth face lands — the same position `water` was in before hidato and twin stars joined it. Which also
means `wizard_3` belongs to this cluster rather than to cosmos: Ma'at is judgement, and its brief names the
scales outright. Cosmos is left with `wizard_4` alone.

**And it wants two tags, not one, because a tag can be wide or narrow.** A necropolis, a curse and the duat
are funerary without being a judgement; the weighing is the narrow place inside the wide one. So
`judgement` sits inside `funerary` exactly as `light` sits inside `sky`:

| Family        | `funerary`             | `judgement`           |
| ------------- | ---------------------- | --------------------- |
| balance scale | ✓                      | ✓ — heart and feather |
| constellation | ✓ — painted ceiling    | —                     |
| sudoku        | ✓ — signs cut in stone | —                     |
| hidato        | ✓ — sealed chambers    | —                     |

The narrow pool has one member, and that is fine because **it is never authored alone**:

```ts
journey("master_2").pyramid("1-5", { encounter: ["judgement", "funerary"] })
journey("expert_1").pyramid("1-4", { encounter: "funerary" })
```

The list is a union, so the Book of the Dead still draws from all four families and clears the floor; the
narrow word only decides the dressing, and the resolver takes the first role a family has a face for. The
scale turns up wearing the scales; every other family wears its funerary face. That is the lighthouse
pattern (§5) with the pools one size larger, and the reason `rolePools.verify.ts` had to start measuring an
authored role whole rather than tag by tag — a one-family narrow tag is only ever legible as half of a
list.

## 10. Restrict or prefer, and the variety either costs

A role narrows the pool a journey draws from, and on a long journey that is the problem: a role is
authored **per section**, so what a player feels is `sections ÷ pool size`.

**The section picks the role; the rooms are DEALT their families out of it** (`placeEncounters.ts`'s
`dealChain`, `allFamilyMeta.ts`'s `allocateEncounterSpread`). A section is one place, dressed one way, but
its rooms hold different puzzles: the chain is dealt from a shuffled bag, so every family in the pool turns
up before any of them comes back, and no two rooms in a row are ever the same puzzle. Before this, a
section resolved to ONE family and gave it to every room it had — a corridor of five rooms in `junior_2`
served hidato five times.

So the ratios below measure how often a **place** repeats its dressing, which is what a role costs. What a
player meets room to room is `pool size` rooms of variety before anything returns, whatever the ratio says.

**The columns below are pool SIZES, not roles a journey wants.** Read a row across: this is how often one
family comes back if that journey were restricted to a pool of that size, whichever role it happened to be.
The sizes are the ones that exist — one (`cosmos`, `judgement`), three (`scribe`, `light`), five (`trade`,
`sky`), six (`water`, `agriculture`, `funerary`, and `["light", "sky"]` as a union), and thirteen for a
journey that restricts to nothing at all.

| Journey     | Sections | Rooms | all 13   | pool of 6 | pool of 5 | pool of 4 | pool of 3 |
| ----------- | -------- | ----- | -------- | --------- | --------- | --------- | --------- |
| `starter_1` | 8        | 13    | 0.6×     | 1.3×      | 1.6×      | 2.0×      | 2.7×      |
| `junior_1`  | 17       | 24    | 1.3×     | **2.8×**  | 3.4×      | 4.3×      | 5.7×      |
| `starter_4` | 19       | 29    | 1.5×     | 3.2×      | 3.8×      | 4.8×      | 6.3×      |
| `junior_4`  | 28       | 47    | 2.2×     | **4.7×**  | 5.6×      | 7.0×      | 9.3×      |
| `expert_3`  | 42       | 107   | 3.2×     | 7.0×      | 8.4×      | 10.5×     | 14.0×     |
| `master_2`  | 50       | 121   | 3.8×     | 8.3×      | 10.0×     | 12.5×     | 16.7×     |
| `wizard_3`  | 63       | 207   | **4.8×** | 10.5×     | 12.6×     | 15.8×     | 21.0×     |

**4.8× is the bar**, because it is the worst variety the game already ships: wizard_3 and wizard_4 draw 63
sections from all thirteen families. Anything at or under it is not a new problem.

**It was 5.7× and it moved because the catalogue grew** — this is the measurement doing exactly what the
line under it always said it would. Two families landing (rush hour, procession) tightened the worst case
the game ships, and every "over the bar" verdict in §4–§8 is read against the new number. Nothing about a
journey changed; the thing they are compared to did.

### Reading the tier tables' last column

Every journey carries its own cost in §4–§8. Two things decide whether it may restrict at all: the pool has
to clear four members (`rolePools.verify.ts`), and `sections ÷ pool` has to land under the bar.

- **`junior_1` is authored and restricted** — `water`, a pool of six, 2.8 turns each. All 22 of its puzzle
  rooms are drawn from that pool and its families turn up across them; its two trap rooms sit outside, as a
  trap carries its own role.
- **`starter_2` is authored and restricted** — `trade`, 3.3 turns each. It became legal the day procession
  took that pool to four, and `starter.ts` carries the line. **Two things to know about what it drew**: its
  starter sections see four of the five families, since canisters debuts at junior, and this world seed
  dealt constellation eight of the fourteen sections against balance scale's four, procession's two and
  rush hour's none. The pool is even (the allocator draws uniformly), so that share is this cut's luck
  rather than a bias, but it is the share a player meets until the world is re-authored. Ten of the
  fourteen come out dressed, because balance scale is the one member that answers `trade` with `default`.
- **`master_1` is authored and prefers** — `["trade", "puzzle"]`, and it is the first journey authored
  under the weighting rather than measured after it. 42 of its 43 sections carry the role and **17 come out
  dressed (40%)**, under the 53% the six older ones average: `trade`'s fifth member is balance scale, which
  answers the role with `default`, so a fifth of the doubled bag adds no dress. Restricting instead would
  have been 8.6 turns each, so preferring is not a compromise here — it is the only mode the length allows.
- **Three are still held back by pool size alone**: `starter_3`, `starter_4` and `junior_3` draw on pools of
  three (`light`, `scribe`). One tag on one existing family turns each into a candidate, which is why §9
  ranks pool size above faces.
- **The rest are simply long.** `expert_1` at 6.2× and `expert_3` at 7.0× draw on full six-family pools and
  still exceed the bar, so they prefer. `junior_2` at 5.5× is the closest of them.
- **Two journeys fit no role at all**: `starter_1`'s dawn and `wizard_2`'s buried sand. `wizard_4`'s void
  has `cosmos` now — one family in it, so the role can be preferred and not yet restricted to.

### The two modes

```ts
// Restrict — the pool is the dress.
journey("junior_1").pyramid("1-3", { encounter: "water" })

// Every family, dressed wherever one can — a role list means "any of these", so `puzzle` re-admits
// everyone while the families that dress the role still wear it.
journey("expert_3").pyramid("1-5", { encounter: ["water", "puzzle"] })
```

**Prefer is weighted now, and this is what it bought.** Unweighted, a themed pool inside the whole
catalogue dressed **34%** of the sections it was asked for (91 of 266 across the six journeys that prefer) —
the journey was authored and two rooms in three did not look it. The allocator puts a family with a face
drawn for the role into the bag twice, and the same six journeys now come out **53%** dressed (140 of 266):

| Journey    | Was         | Now             |
| ---------- | ----------- | --------------- |
| `expert_1` | 13/34 (38%) | **18/34 (53%)** |
| `master_2` | 19/48 (40%) | **27/48 (56%)** |
| `master_3` | 19/51 (37%) | **26/51 (51%)** |
| `master_4` | 10/45 (22%) | **20/45 (44%)** |
| `wizard_1` | 16/35 (46%) | **22/35 (63%)** |
| `wizard_3` | 14/53 (26%) | **27/53 (51%)** |

**Twice, not more.** The point of preferring rather than restricting is that the rest of the catalogue still
turns up; a heavier thumb converges on the restriction the author declined to write. Half the rooms dressed
is a journey that reads as its place while still surprising you.

**`["default"]` is not dressing.** Declaring a face as `default` says "I already read as that place", which
is the weaker claim of §2's two columns — so it earns no second entry. That is also why preferring `sky`
stays a no-op: every family in that pool answers with the face it was going to draw anyway.

**Restricting is untouched.** There the pool IS the dress, so every entry already dresses and doubling them
all changes nothing but the arithmetic. `allFamilyMeta.spec.ts` holds both halves, and holds that a list of
two THEMED tags (`["light", "sky"]`) stays a flat union rather than becoming a preference.

Preferring `sky` is inherently a no-op: every family in that pool serves it with its default face (§2), so
there is nothing to weight toward. A star journey has to restrict.
