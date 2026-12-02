import { seedable, type FamilyMeta } from "@/game/families/familyMeta"
import { generatePairPuzzle, gradePairPuzzle } from "./generatePairPuzzle"
import { PAIR_PUZZLE_CONFIG } from "./pairPuzzleConfig"

export const PAIR_PUZZLE_META: FamilyMeta = {
  id: "pair-puzzle",
  ownerMod: "puzzle",
  tags: ["puzzle", "funerary", "cosmos"],
  faces: { funerary: ["default"], cosmos: ["beetles"] },
  themes: ["default", "beetles"],
  minTier: "expert",
  icon: "⚰️",
  color: "stone",
  seedable: seedable({
    resolveOptions: ({ difficulty }) => PAIR_PUZZLE_CONFIG[difficulty ?? "expert"],
    generate: generatePairPuzzle,
    grade: gradePairPuzzle,
  }),
  rewardPriority: 60,
}
