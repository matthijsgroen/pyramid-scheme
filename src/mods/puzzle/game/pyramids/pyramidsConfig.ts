import type { Difficulty } from "@/data/difficultyLevels"
import type { PyramidsOptions } from "./generatePyramids"

type Tier = { size: number } & PyramidsOptions

/**
 * The family debuts at expert (PUZZLE_FAMILIES.md, Pyramids seen from the edge) and grows by size first, then
 * by how thin the ring gets and how many what-ifs a solve may take. Six wide is the ceiling: a bigger Latin
 * square is where futoshiki's clock ran out.
 *
 * Measured over 30 seeds a tier, the full search each:
 *
 * | Tier   | Grid | Cap          | Edge numbers | Givens | Solver steps | Case splits | Opposite pairs | Cost a board |
 * | ------ | ---- | ------------ | ------------ | ------ | ------------ | ----------- | -------------- | ------------ |
 * | expert | 5×5  | oppositePair | 14 (floor)   | 0–2    | 33–49        | 0           | 7–18           | 11ms         |
 * | master | 6×6  | oppositePair | 10–19        | 1–5    | 46–78        | 0           | 9–28           | 68ms         |
 * | wizard | 6×6  | caseSplit    | 8–17         | 0–4    | 45–81        | 2–6         | 3–28           | 308ms        |
 *
 * **Master reads; wizard supposes.** Master is expert's ladder on the largest grid with the ring thinned as far
 * as that ladder allows, so every step is still read straight off an edge. Wizard is the only tier that must
 * try a height and watch the board break. Uncapped, that tail ran to twelve case splits on one board; six keeps
 * the median at five and the worst board inside the time budget without costing a single failed seed.
 */
export const PYRAMIDS_CONFIG: Record<Difficulty, Tier> = {
  // Unreachable below the family's minTier; the table is total, so these point at the gentlest real tier.
  starter: { size: 5, techniqueCap: "oppositePair", requires: ["oppositePair"], keepClues: 14 },
  junior: { size: 5, techniqueCap: "oppositePair", requires: ["oppositePair"], keepClues: 14 },
  // The board the designer played: most of the ring kept, and every board turns on reading both ends at once.
  expert: { size: 5, techniqueCap: "oppositePair", requires: ["oppositePair"], keepClues: 14 },
  master: { size: 6, techniqueCap: "oppositePair", requires: ["oppositePair"] },
  wizard: { size: 6, techniqueCap: "caseSplit", requires: ["caseSplit"], maxCaseSplits: 6 },
}
