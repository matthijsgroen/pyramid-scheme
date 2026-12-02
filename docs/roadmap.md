# Roadmap

The one list of open work, per release milestone. The progress board in Herdr reads it; the orchestrator moves cards
by adding `branch: <name>` (an indented line under the card) and ticking boxes. Released tiers' leftovers wait in
the triage list until the designer marks each done or still open.

Status: `- [ ]` open, `- [~]` built but not yet playtested, `- [x]` done. A card whose `branch:` has a worktree shows
as in progress, with an open PR as review, with a merged PR as to test until it is ticked.

## Released: to triage

### Starter

- [x] Build: Walk paths through rooms: the explorer walks a path inside a room instead of always through its centre,
      so a prop can stand in the middle (from Thursday 2026-10-29).
- [x] Checks in the game: A camp part popup and a find popup with its art.
- [x] Checks in the game: A new chapter after finishing the starter tier.
- [ ] Checks in the game: A tomb at 2 of 3 map pieces: locked, with the map hint.
- [x] Checks in the game: "Onderbreek expeditie" asks first with a pyramid under way.
- [~] Checks in the game: The gate popup shows the merchant's ward door and the colour door.
- [x] Checks in the game: The starter tomb's cave: the bone lever in its stone heap reads, and is thrown.
- [x] Designer choices: The opening story scene counting as news in the Verzameling.
- [~] Designer choices: Ipi's tomb arrival through the develop-mode jump.
- [ ] Designer choices: The dashed current stop in Alle reizen.
- [ ] Designer choices: Find icons on the haul screen (the jar is tiny).
- [x] Designer choices: Uitpakken pinned to the bottom on a phone.
- [ ] Designer choices: Cinzel not loaded; titles in the browser's serif.
- [x] UI changes: The haul list's icons fit their box: coins, mosaic pieces, map pieces and fragments are whole, not cropped.
- [~] UI changes: On desktop the side panel is gone during a conversation, not left empty.
- [x] UI changes: The popup on mobile and the side panel on desktop: a semi-transparent background with a backdrop blur.

- [~] Checks in the game: a Switch 2 controller in Chrome — its id and mapping, A/B on the right actions.
- [~] Checks in the game: canisters by keys — Enter on the held jar puts it down.
- [~] Checks in the game: in a two-speaker scene the portrait and bubble swap sides; the arrival plays with tutorials off.
- [~] Checks in the game: the starter tomb's cavern floors 2 (pitStair) and 4 (throwItBack) play through to the pillar.
- [ ] Fix: a stale starter_1 story bubble stays over the tomb screens and blocks taps (check it still happens).
- [ ] Fix: the revisited cavern's solved board draws its bottom row oddly.
- [ ] Art: camp layer flaws — seating-stone notch, oven/pavilion/astrolabe tied to other parts, the second palm's ragged crown.
- [~] Checks in the game: an empty haul shows the fire, rest panel and "Naar het kamp".
- [~] Checks in the game: the mosaic window — "n van 416 stukjes", "k nieuw" and the bar.
- [~] Checks in the game: Bastet level 2 and starter_4 level 3 have a way on from the entrance.
- [~] Checks in the game: Bastet's cat statues read as the temple's on all four pyramids.
- [~] Checks in the game: starter ward paths in later pyramids read as worth a return.
- [~] Checks in the game: the starter tomb's extra chest side paths keep tableau-to-tableau reading.
- [~] Checks in the game: the starter mosaic fills completely without the detector.
- [~] Checks in the game: the map table opens Kaarttafel with Kompas and Gangenzoeker tabs.
- [~] Checks in the game: the camp compass lists only reachable pieces; the empty line is not too frequent.
- [~] Checks in the game: detector part claims say "n van 3" / "n van 4".
- [~] Checks in the game: long-word and Cyrillic/Greek languages fit their buttons on a phone.
- [ ] Decide: write the cave prop target into visual-direction.md (props measure 12–22 L* on their lit material; the
      whole-sprite 25 L* is unreachable).
- [~] Checks in the game: a finished tier folds in Alle reizen with a dot when something is left; a stop with
  something new carries its dot.
- [ ] Designer choices: the Constructies heading is brown without icon, unlike the hieroglyph sections.

### Junior

- [x] Build: Rooms that grow for larger art: a room claims more floor where a prop's footprint needs it, the walk path
      routed round it (the banquet table and the lotus pool in the middle). The same question for every tier after.
- [x] Build: Pass-through chambers read as rooms on the re-laid junior floors (1.17 a floor today).
- [x] Build: The last junior bake done, then junior's carve recorded: `yarn junior-freeze:record`, commit
      `src/data/juniorCarve.json`; `yarn junior-freeze` passes, not skipped.
- [x] Checks in the game: A save that finished starter: the junior chapter plays at the camp and the four junior expeditions open.
- [x] Checks in the game: Each junior arrival plays once, on the first pyramid of `junior_1` … `junior_4`.
- [x] Checks in the game: `bond.junior` plays on a board in a junior expedition, and never on a junior-level board in a starter one.
- [x] Checks in the game: Every junior floor plays to its exit, its lock solved, on a phone and on desktop.
- [~] Checks in the game: Henut's tomb: the cave, the pillar and the cavern beats; her scene in her vanity room; her wall set right
  with Hathor, a sign a junior player holds, and `tomb.juniorFixed` after it.
- [~] Checks in the game: The reading screen at Henut's wall reads on a phone and on desktop.
- [x] Checks in the game: The tall wall items (stelae, tally board) stand on the wall face, not over the floor.
- [x] Checks in the game: A starter save carries over untouched: `yarn starter-freeze` green, the explorer where they stood.

- [~] Checks in the game: junior props in their own colours, copper only as accent, sized against the explorer.
- [~] Checks in the game: the patron Thoth statue (junior_1, junior_3) reads as the floor's god, not decor.
- [~] Checks in the game: Temple of Thoth (junior_3) pyramids 1-4 deal scribe puzzles more often and read as writing.
- [~] Checks in the game: each junior lesson floor teaches its control alone, without Fez; propose a Fez line where it does not.
- [~] Checks in the game: sluice's barred region fades in as water and drains in about a second.
- [~] Checks in the game: a north/south zipline's launch and landing stand right at the art.
- [~] Checks in the game: junior ward pockets on starter floors draw junior art, not flat brown.
- [ ] Art: the camp's second jar stands far from the first until the well lands; shift it in.
- [ ] Decide: leverSwapsDoors' hall-left gate stops no one (yarn lock warns; junior_2 site 2 and the expert_3 site 1
      stand-in): reshape (junior needs a save migration) or keep.
- [~] Checks in the game: buy the donkey for 200 found coins at Fez's stall in the junior tomb: sold out, Alle reizen
  opens expert, animal.boughtDonkey plays.

## Expert

- [ ] Traps: hearts full on the coming-home screen after trap damage.
- [ ] A waterskin heals one heart while hurt, two with pack-mule.
- [ ] Walk: Piramide van Djoser (expert_4) level 4, `buildersLift`, side paths in the lock's corridors.
- [ ] Art: `expert/wall-face`, `expert/threshold`; `door/ward-expert`.

### Puzzle families (PUZZLE_FAMILIES §7.1: 8 debuts)

- [ ] Pair puzzle (§4.25b) into the world at expert, re-baked.
      branch: puzzle/pair-expert
- [ ] Probes + concept docs: paths (§4.44), coupled durations (§4.35), map colouring (§4.40).
      branch: puzzle/expert-probes
- [ ] Canal (§4.22): generator, solver, screen, lab. Playtest in the lab.
      branch: puzzle/canal
- [ ] Canal looks: haul road (trade) and corridor (tomb), after the lab playtest.
- [ ] Playtest pair puzzle at expert (7×7, `claimed` required): too gentle or too hard?

### Proposed

- [ ] Lock: place counterweight on expert_3 site 1 (passes yarn lock; carve untried; its header says master).
- [ ] Lock: place twoStones on expert_4 site 1 (passes yarn lock).
- [ ] Lock: reshape observatory for expert_3 site 2, its three-way board off the route.
- [ ] Playtest: Claude's seven expert locks: festivalProcession, hourglass, highWater, lockChamber, throughTheWall,
      scaffold, buildersLift.
- [ ] Decide: the stoneGate.lock header ("not placed yet") now that it stands in Djoser.
- [ ] Decide: fog of a room-free lock region (stoneGate's hall3 re-fogged after a re-carve).
- [ ] Decide: a lit torch in fog differs from an unlit one only by its light pool — art change?
- [~] Walk: expert_3 pyramid 5 doubleBack, whether the zipline back to s1 reads and keeps the lock hard.
- [~] Walk: Djoser (expert_4) pyramid 5, stoneGate on a full floor, leave and come back with stones kept; and in the
  Lock editor to the end.
- [~] Walk: a three- to six-step procession door in the Lock editor, Carve and play, on a phone too; with plates, no
  walking round, reset.
- [~] Walk: the narrow passage live — wall fade, squeeze size and speed, the two-leg corner, both directions, "Cannot
  pass with a stone", walking to the nearer side on a loop.
- [~] Walk: torch and flood (Lock playground) — flooding puts a lit torch out visibly, drained it reads unlit, the door
  face shows the flames it wants.
- [~] Walk: nested stone locks in the Lock playground — pass through, stay inside, shared; does a stone wandering into
  the outer lock read as fair.
- [~] Walk: a zipline launch stops a carried stone ("Cannot pass with a stone").
- [~] Walk: tapping a narrow wall whose near side is a node skips that node's offer — judge whether it reads.
- [~] Walk: twoStones in the Lock playground and Lock editor — plates sink under the explorer, the exit door with two
  stones, carrying survives a reload.
- [ ] Art: the plate/stone icon on a door face clips its 40px ring.
- [ ] Art: the explorer carrying a stone in the exit's light shaft looks washed out.
- [ ] Art: the narrowAlong wall pokes above the corridor top.
- [ ] Art: a starter-style narrow passage (stacked crates, same opening) for starter ward pockets on later floors,
      through the mechanism-style fallback.
- [ ] Decide: delete the "nothing else moved" test in src/mods/puzzleSeeds.verify.ts (it pins authored counts).
- [~] Checks in the game: an expert tomb shop sells two waterskins at 30 beside the cart and camel; coming home hurt
  plays camp.rested.
- [ ] Decide: animal arrival lines on the haul in save order or purchase order.
- [ ] Build: the last expert bake, then expert's carve recorded: yarn expert-freeze:record, commit
      src/data/expertCarve.json; LAST_RELEASED_DIFFICULTY = "expert".
- [ ] Checks in the game: a travel card sent through WhatsApp, iMessage and Telegram still reads on the other device.

## Master

- [ ] More floor locks on the master floors, the designer's; master/ holds 9 locks, weighingOfTheHeart stands on
      master_2 site 5.
- [ ] Art: `master/floor` (re-roll queued), `master/wall-face`, `master/threshold`; `door/ward-master`.
- [ ] The rest of the `light` mechanism set — plate, gate, drop, pipe hole, narrow passage — read on the dark floor
      (`Topology/On every floor`, `yarn tsx scripts/mechanismColour.ts`).

### Proposed

- [ ] Lock: place masonsRamp on a master floor.
- [ ] Lock: bring bathHouse to main (it lives on branch designer/lock-drafts), then place it on a master floor,
      optionally with a procession door.
- [ ] Decide: bathHouse fork Y — a lever swap, or real branches?
- [ ] Build: more storeys per master pyramid (mainFloors in spec/master.ts), alternating a hall-with-set-pieces floor
      and a big-lock floor.
- [ ] Build: master activities in activities.ts (themed-rooms.md names 4 of 8: treasury, audience, burial, armoury;
      the designer names the rest or settles on 4).
- [ ] Loot: master_3 and master_4 puzzle rooms hold 10–39% loot and no puzzle money (master_1/2: ~70%).
- [ ] Story: write tomb.masterB, so the Hall of Osiris gets a ghost and a conversation room.
- [ ] Decide: build the offering arc (bond.master, altar.*) or move bond.master to where it plays.
- [ ] Build: master_3's found-object encounter (the camp), script only today.
- [ ] Story: approve the draft cave/pillar/cavern beats of the master tombs and camp.chapterMaster.
- [ ] Decide: Act 4's open questions (script-act-4.md §Open).
- [ ] Build: the last master bake, then master's carve freeze recorded.

## Wizard

- [ ] More floor locks on the wizard floors, the designer's; the web puzzles stand on them.
- [ ] The web puzzles: the wizard_3 sand web lock over the wizard floor locks, its content the designer's
      (sand-pyramid.md; engine and editor on main, slice 11 waits on the designer).
- [ ] Art: `wizard/wall-face`, `wizard/threshold`; `door/ward-wizard`.
- [ ] Walk: the ward stair, the cave and the climb into the Sphinx, with its five puzzles — once the
      Vault's key can be found.
- [ ] Ending polish: beats on the way to the Sphinx, a look-around before the reading; the Sphinx's four surfaces
      painted (`yarn repaint sphinx/…`).

### Proposed

- [ ] Build: make the Vault of the Gods' key obtainable.
- [ ] Story: fire end.1-2, the ending (recommended right after reading.sphinx on the Sphinx floor, then in
      ALL_SCENES); nothing plays it today. Blocks the release.
- [ ] Build: wizard rooms and activities (0 of 9; themed-rooms.md names 4: weighing of the heart, Nut's sky, sun
      barque, primordial waters).
- [ ] Loot: wizard_3 and wizard_4 puzzle rooms hold 10–15% loot and no puzzle money.
- [ ] Art: prompts for wizard/wardChest, wardChestOpen, chestPropOpen.
- [ ] Story: approve the draft cave/pillar/cavern beats of the three wizard tombs and camp.chapterWizard; Fez's line
      when sand clears.
- [ ] Build: wizard_b's notebook encounter.
- [ ] Decide: Act 5's open questions (script-act-5.md §Open), together with the offering arc.
- [ ] Build: the last wizard bake, then wizard's carve freeze recorded.
