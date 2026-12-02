import type { Difficulty } from "@/data/difficultyLevels"
import type { TriosOptions } from "./generateTrios"

/**
 * Difficulty is WHICH trios the deal holds, not how many cards (PUZZLE_FAMILIES.md, Trios). Expert debuts at
 * the bottom of the family's own scale: colour held fixed, two or three trios, at least two of them sharing a
 * card, at most one all-different. Master lets colour vary and asks for the hardest rung, an all-different trio
 * reusing a card. Wizard deals twelve.
 *
 * Measured over 20 000 random deals each, the share that already matches the recipe:
 *
 * | Tier   | Cards | Features | Trios | All-different | Overlapping       | A deal kept |
 * | ------ | ----- | -------- | ----- | ------------- | ----------------- | ----------- |
 * | expert | 9     | 3        | 2–3   | 0–1           | two or more       | 34.0%       |
 * | master | 9     | 4        | 3–4   | 1–2           | an all-different  | 3.3%        |
 * | wizard | 12    | 4        | 4–5   | 2–3           | an all-different  | 5.4%        |
 *
 * Trios share cards on purpose: a found trio's cards stay in play, so the player keeps meeting trios they
 * already have. About a quarter of kept expert boards hold 2 trios; master holds 3 trios 86%, wizard 4 trios
 * 65%. Every board builds in under a millisecond, so generation cost decides nothing here.
 */
const EXPERT: TriosOptions = {
  cards: 9,
  features: 3,
  trios: [2, 3],
  allDifferent: [0, 1],
  overlapping: [2, 3],
  allDifferentOverlapping: 0,
}

const MASTER: TriosOptions = {
  cards: 9,
  features: 4,
  trios: [3, 4],
  allDifferent: [1, 2],
  overlapping: [2, 4],
  allDifferentOverlapping: 1,
}

const WIZARD: TriosOptions = {
  cards: 12,
  features: 4,
  trios: [4, 5],
  allDifferent: [2, 3],
  overlapping: [2, 5],
  allDifferentOverlapping: 1,
}

export const TRIOS_CONFIG: Record<Difficulty, TriosOptions> = {
  // Unreachable below the family's minTier; the table is total, so these point at the gentlest real tier.
  starter: EXPERT,
  junior: EXPERT,
  expert: EXPERT,
  master: MASTER,
  wizard: WIZARD,
}
