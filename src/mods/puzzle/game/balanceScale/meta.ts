import { seedable, type FamilyMeta } from "@/game/families/familyMeta"
import { BALANCE_CONFIG } from "./balanceConfig"
import { generateBalance, gradeBalance } from "./generateBalance"

export const BALANCE_META: FamilyMeta = {
  id: "balance-scale",
  ownerMod: "puzzle",
  // `trade` because weighing goods IS the merchant act (PUZZLE_FAMILIES.md theme taxonomy, Trade) — a pyramid
  // that asks for trade puzzles draws this and the star map wearing its haul-road skin, which is what keeps a
  // themed pool from being a one-family pool.
  // Weighing goods is the merchant's act, and weighing a heart against the feather of truth is the same
  // scene in a tomb — PUZZLE_FAMILIES.md titles this family "Balance scale (weighing of the heart)",
  // so the funerary reading is the one it started from. `judgement` is the narrow place inside `funerary`
  // (docs/game-design/journeys.md: judgement is the balance scale's word, the Hall of Ma'at's room): this
  // family is the only one that draws the weighing itself, and a journey asks for the pair so the scale
  // wears the scales while its neighbours wear the wider tomb.
  tags: ["puzzle", "trade", "funerary", "judgement", "water"],
  // Two faces on one board: the merchant's own pieces, and the weighing of the heart — the same scale with
  // its unknowns drawn as the heart, the feather and what stands around them. A site never names a skin, it
  // names a role (docs/instructions/puzzle-screens.md: no site names a skin); the lab's picker is what reads
  // this list.
  themes: ["default", "weighing"],
  // Debuts at T1 (balance-scale.md: the starter cap is T1 equal shares), and its own starter board is two
  // glyphs on two scales with a number to share out, so it enters at the bottom of its own scale wherever the
  // allocator drops it (P4).
  // The weighing of the heart under both the wide role and the narrow one — for this family they are the
  // same room. `trade` answers with the default: a scale weighing goods is a market instrument without
  // being dressed as one, which is a claim worth stating rather than leaving out.
  faces: {
    trade: ["default"],
    funerary: ["weighing"],
    judgement: ["weighing"],
    water: ["default"],
  },
  minTier: "starter",
  icon: "⚖️",
  color: "purple",
  rewardPriority: 60, // fills only once treasure's guaranteed slots are spoken for
  seedable: seedable({
    resolveOptions: ({ difficulty }) => BALANCE_CONFIG[difficulty ?? "starter"],
    generate: generateBalance,
    grade: gradeBalance,
  }),
}
