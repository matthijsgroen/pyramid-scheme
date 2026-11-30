# Technical debt

Engineering debt that blocks no release. Release work lives in [`roadmap.md`](roadmap.md). Run a fresh grep or lint
for counts; this file holds only the priorities a scan cannot give.

- **State models (highest risk: saves).** `useJourneys` and `useProgression` mutate inline with no
  `src/game/*State.ts` domain module; then `useInventory`; `TombPuzzle` annotations last
  (`docs/instructions/state-models.md`).
- **Untested utilities.** `src/support` has no specs for `boardFixture`, `hashString`, `revealText`,
  `useGameStorage`, `useTimeout` (`docs/instructions/testing.md`: every function).
- **A Fez buy writes two saves.** Not one transaction across stores: a failed write can give the reward without the
  sold-out mark. Fix: one cross-store write, or a pending-buy record replayed on load.
- **Story rooms are authored, not guessed.** Per-node `args` names a conversation's scene (drop the `sceneFor`
  regex and `FEZ_MET_IN`), an additive story-room selector replaces `pathPuzzles: N+1`,
  `story/toggleOff.verify.ts` pins what a story room becomes with the mod off, and tilesets become one exported
  list instead of the `Tileset` literal.
- **A door that loses its mechanism owner (mod off) and also lists floor keys stays shut under `all`**
  (`openDoorsFor` in `src/game/mechanismDoors.ts`: a gate key no mechanism names says no).

Not debt, though a scan flags it: hooks in `*.stories.tsx`, type-only React imports in `src/game`, raw `className`
in `src/app` that predates the rule (fix when touched).
