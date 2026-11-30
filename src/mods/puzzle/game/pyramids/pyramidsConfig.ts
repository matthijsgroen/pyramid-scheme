import type { Difficulty } from "@/data/difficultyLevels"
import type { PyramidsOptions } from "./generatePyramids"

/** The lab offers two sizes per tier while the debut tier is still open (PUZZLE_FAMILIES.md (Pyramids, seen from the edge)). */
export const PYRAMIDS_VARIANTS = ["smaller", "larger"] as const

export type PyramidsVariant = (typeof PYRAMIDS_VARIANTS)[number]

type Tier = Record<PyramidsVariant, { size: number } & PyramidsOptions>

// A prototype's dials. Expert keeps most of the ring and stops at reading both ends of a line; master thins
// the ring to what the ladder needs and may ask for a case split.
const EXPERT: Tier = {
  smaller: { size: 4, techniqueCap: "oppositePair", requires: ["oppositePair"], keepClues: 12 },
  larger: { size: 5, techniqueCap: "oppositePair", requires: ["oppositePair"], keepClues: 14 },
}

const MASTER: Tier = {
  smaller: { size: 5, techniqueCap: "caseSplit", requires: ["oppositePair", "caseSplit"] },
  larger: { size: 6, techniqueCap: "caseSplit", requires: ["oppositePair", "caseSplit"] },
}

export const PYRAMIDS_CONFIG: Record<Difficulty, Tier> = {
  // Unreachable below the family's minTier; the table is total, so these point at the gentlest real tier.
  starter: EXPERT,
  junior: EXPERT,
  expert: EXPERT,
  master: MASTER,
  wizard: MASTER,
}

export const pyramidsOptionsFor = (difficulty: Difficulty | undefined, variant: string | undefined) => {
  const tier = PYRAMIDS_CONFIG[difficulty ?? "expert"]
  return tier[
    (PYRAMIDS_VARIANTS as readonly string[]).includes(variant ?? "") ? (variant as PyramidsVariant) : "smaller"
  ]
}
