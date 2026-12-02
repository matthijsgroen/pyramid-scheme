import type { ModDescriptor } from "../modDescriptor"
import { SUMPLETE_META } from "./game/sumplete/meta"
import { BALANCE_META } from "./game/balanceScale/meta"
import { FUTOSHIKI_META } from "./game/futoshiki/meta"
import { ECLIPSE_META } from "./game/eclipse/meta"
import { CONSTELLATION_META } from "./game/constellation/meta"
import { STAR_BATTLE_META } from "./game/starBattle/meta"
import { TWIN_STARS_META } from "./game/starBattle/twinStars"
import { HIDATO_META } from "./game/hidato/meta"
import { CANISTERS_META } from "./game/canisters/meta"
import { SUDOKU_META } from "./game/sudoku/meta"
import { RUSH_HOUR_META } from "./game/rushHour/meta"
import { PROCESSION_META } from "./game/procession/meta"
import { PROCESSION_DOOR_META } from "./game/processionDoor/meta"
import { PYRAMIDS_META } from "./game/pyramids/meta"
import { PAIR_PUZZLE_META } from "./game/pairPuzzle/meta"

// The puzzle mod descriptor. Owns the general math-puzzle families (sumplete, balance-scale, futoshiki,
// eclipse, constellation, star battle, twin stars, hidato, sudoku, pyramids, pair puzzle). A root mod: it stays on in
// production (turning it off leaves puzzle rooms with no family, so they only auto-resolve via
// the family-absence pass-through — a degenerate world, not a playable one). It is a real REGISTERED_MODS entry anyway so its family
// metadata flows through MOD_FAMILY_META like every other mod's — adding a new puzzle family is then a
// pure plugin, with no edit to core's family list. Toggle-off is the isolation TEST (no core residue),
// not a shipping mode.
//
// This list IS the world switch: a family here enters the gen-time encounter pool for its tag at or
// above its minTier, and the world file is regenerated with the ids it allocates. A family left out
// is playable in the puzzle lab and nowhere else. The procession door is the exception: it realises a lock's
// sequence, its tag names no role, and only the lock word `procession` places it.
//
// Game-side only (no React). The puzzle room Components register via the puzzle app entrypoint
// (src/mods/puzzle/app, pulled in by registerModApps), each gated on this mod being enabled.
export const puzzleMod: ModDescriptor = {
  id: "puzzle",
  families: [
    SUMPLETE_META,
    BALANCE_META,
    FUTOSHIKI_META,
    ECLIPSE_META,
    CONSTELLATION_META,
    STAR_BATTLE_META,
    TWIN_STARS_META,
    HIDATO_META,
    CANISTERS_META,
    SUDOKU_META,
    RUSH_HOUR_META,
    PROCESSION_META,
    PROCESSION_DOOR_META,
    PYRAMIDS_META,
    PAIR_PUZZLE_META,
  ],
}
