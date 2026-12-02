import type { Difficulty } from "@/data/difficultyLevels"
import type { CanalPuzzle } from "./generateCanal"
import boards from "./boards.fixture.json"
import { reviveBoards } from "@/support/boardFixture"

/**
 * Boards the generator made once, checked in beside it. `yarn generate-boards canal` rewrites it, and
 * `generateCanal.verify.ts` rebuilds it and compares it against the generator, so the specs never assert things
 * about boards the game no longer makes.
 */
export const FIXTURE = reviveBoards<Record<Difficulty, CanalPuzzle[]>>(boards)

/** Seeds 1..FIXTURE_SEEDS per tier, and the number of boards a tier's entry therefore holds. */
export const FIXTURE_SEEDS = 12
