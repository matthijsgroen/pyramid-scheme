# Roadmap

The one list of open work, per release milestone. The progress board in Herdr reads it; the orchestrator moves cards
by adding `branch: <name>` (an indented line under the card) and ticking boxes. Released tiers' leftovers wait in
the triage list until the designer marks each done or still open.

Status: `- [ ]` open, `- [~]` built but not yet playtested, `- [x]` done. A card whose `branch:` has a worktree shows
as in progress, with an open PR as review, with a merged PR as to test until it is ticked.

## Released: to triage

### Starter

- [ ] Build: Walk paths through rooms: the explorer walks a path inside a room instead of always through its centre,
      so a prop can stand in the middle (from Thursday 2026-10-29).
- [ ] Checks in the game: A camp part popup and a find popup with its art.
- [ ] Checks in the game: A new chapter after finishing the starter tier.
- [ ] Checks in the game: A tomb at 2 of 3 map pieces: locked, with the map hint.
- [ ] Checks in the game: "Onderbreek expeditie" asks first with a pyramid under way.
- [ ] Checks in the game: The gate popup shows the merchant's ward door and the colour door.
- [ ] Checks in the game: The starter tomb's cave: the bone lever in its stone heap reads, and is thrown.
- [ ] Designer choices: The opening story scene counting as news in the Verzameling.
- [ ] Designer choices: Ipi's tomb arrival through the develop-mode jump.
- [ ] Designer choices: The dashed current stop in Alle reizen.
- [ ] Designer choices: Find icons on the haul screen (the jar is tiny).
- [ ] Designer choices: Uitpakken pinned to the bottom on a phone.
- [ ] Designer choices: Cinzel not loaded; titles in the browser's serif.
- [ ] UI changes: The haul list's icons fit their box: coins, mosaic pieces, map pieces and fragments are whole, not cropped.
- [ ] UI changes: On desktop the side panel is gone during a conversation, not left empty.
- [ ] UI changes: The popup on mobile and the side panel on desktop: a semi-transparent background with a backdrop blur.

### Junior

- [ ] Build: Rooms that grow for larger art: a room claims more floor where a prop's footprint needs it, the walk path
      routed round it (the banquet table and the lotus pool in the middle). The same question for every tier after.
- [ ] Build: Pass-through chambers read as rooms on the re-laid junior floors (1.17 a floor today).
- [ ] Build: The last junior bake done, then junior's carve recorded: `yarn junior-freeze:record`, commit
      `src/data/juniorCarve.json`; `yarn junior-freeze` passes, not skipped (handover-junior-release.md, E1).
- [ ] Checks in the game: A save that finished starter: the junior chapter plays at the camp and the four junior expeditions open.
- [ ] Checks in the game: Each junior arrival plays once, on the first pyramid of `junior_1` … `junior_4`.
- [ ] Checks in the game: `bond.junior` plays on a board in a junior expedition, and never on a junior-level board in a starter one.
- [ ] Checks in the game: Every junior floor plays to its exit, its lock solved, on a phone and on desktop.
- [ ] Checks in the game: Henut's tomb: the cave, the pillar and the cavern beats; her scene in her vanity room; her wall set right
      with Hathor, a sign a junior player holds, and `tomb.juniorFixed` after it.
- [ ] Checks in the game: The reading screen at Henut's wall reads on a phone and on desktop.
- [ ] Checks in the game: The tall wall items (stelae, tally board) stand on the wall face, not over the floor.
- [ ] Checks in the game: A starter save carries over untouched: `yarn starter-freeze` green, the explorer where they stood.

## Expert

- [ ] Traps: hearts full on the coming-home screen after trap damage (§5, phase 1).
- [ ] A waterskin heals one heart while hurt, two with pack-mule (§5, phase 1).
- [ ] Walk: Piramide van Djoser (expert_4) level 4, `buildersLift`, side paths in the lock's corridors (§5, phase 4b).
- [ ] Art: `expert/wall-face`, `expert/threshold`; `door/ward-expert`.

### Proposed

- [ ] Build: counterweight's mechanic, so it replaces the stand-in on expert_3 site 1 (designer-todo.md)
- [ ] Build: twoStones' mechanic, so it replaces the stand-in on expert_4 site 1 (designer-todo.md)
- [ ] Lock: reshape observatory for expert_3 site 2, its three-way board off the route (designer-todo.md)
- [ ] Playtest: Claude's seven expert locks: festivalProcession, hourglass, highWater, lockChamber, throughTheWall,
      scaffold, buildersLift (designer-todo.md)
- [ ] Decide: relay and doubleBack stay expert or move to junior (designer-todo.md)
- [ ] Decide: how doubleBack compiles a drop beside a gate, then fold its TypeScript twin into the .lock (designer-todo.md)
- [ ] Decide: the stoneGate.lock header ("not placed yet") now that it stands in Djoser (designer-todo.md)
- [ ] Decide: fog of a room-free lock region (stoneGate's hall3 re-fogged after a re-carve) (designer-todo.md)
- [ ] Walk: expert_1 pyramid 4 doubleBack, whether the zipline back to s1 reads and keeps the lock hard (playtest-backlog.md)
- [ ] Walk: Djoser (expert_4) pyramid 5, stoneGate on a full floor, leave and come back with stones kept (playtest-backlog.md)
- [ ] Walk: a five-step procession door in the Lock editor, Carve and play, on a phone too (playtest-backlog.md)
- [ ] Walk: the narrow passage live, its wall fade, squeeze speed and two-leg corner (playtest-backlog.md)
- [ ] Art: the plate/stone icon on a door face clips its 40px ring (playtest-backlog.md)
- [ ] Art: the explorer carrying a stone in the exit's light shaft looks washed out (playtest-backlog.md)
- [ ] Art: the narrowAlong wall pokes above the corridor top (playtest-backlog.md)

## Master

- [ ] More floor locks on the master floors — the designer writes master locks (designer-todo.md); today master is
      `bathHouse` and Claude's `masonsRamp`.
- [ ] Art: `master/floor` (re-roll queued), `master/wall-face`, `master/threshold`; `door/ward-master`.
- [ ] The rest of the `light` mechanism set — plate, gate, drop, pipe hole, narrow passage — read on the dark floor
      (`Topology/On every floor`, `yarn tsx scripts/mechanismColour.ts`).

### Proposed

- [ ] Lock: place masonsRamp on a master floor (designer-todo.md)
- [ ] Lock: place bathHouse on a master floor, optionally with a procession door (designer-todo.md)

## Wizard

- [ ] More floor locks on the wizard floors, the designer's (designer-todo.md); the web puzzles stand on them.
- [ ] The web puzzles: the wizard_3 sand web lock over the wizard floor locks, its content the designer's
      (sand-pyramid.md; engine and editor on main, slice 11 waits on the designer).
- [ ] Art: `wizard/wall-face`, `wizard/threshold`; `door/ward-wizard`.
- [ ] Walk: the ward stair, the cave and the climb into the Sphinx, with its five puzzles (§5, phase 4c) — once the
      Vault's key can be found.
- [ ] Ending polish: beats on the way to the Sphinx, the Sphinx's four surfaces painted (handover-camp-release.md,
      "After the release").

### Proposed

- [ ] Design: retune futoshiki wizard (7x7, about 45 min) to the 6-minute cap (technical-debt.md)
- [ ] Build: make the Vault of the Gods' key obtainable (handover-camp-release.md)
