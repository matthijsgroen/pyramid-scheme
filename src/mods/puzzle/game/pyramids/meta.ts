import { seedable, type FamilyMeta } from "@/game/families/familyMeta"
import { generatePyramids, gradePyramids } from "./generatePyramids"
import { PYRAMIDS_VARIANTS, pyramidsOptionsFor } from "./pyramidsConfig"

export const PYRAMIDS_META: FamilyMeta = {
  id: "pyramids",
  ownerMod: "puzzle",
  // Only the bench tag: no role, so no site could ask for it even if it were dealt.
  tags: ["puzzle"],
  themes: ["default"],
  // Expert or master per PUZZLE_FAMILIES.md (Pyramids, seen from the edge); the designer picks after playing
  // it. Lab-only because it is not in `puzzleMod.families`.
  minTier: "expert",
  icon: "🔺",
  color: "amber",
  variants: [...PYRAMIDS_VARIANTS],
  rewardPriority: 60,
  seedable: seedable({
    resolveOptions: ({ difficulty, variant }) => pyramidsOptionsFor(difficulty, variant),
    generate: (seed, { size, ...options }, attempts) => generatePyramids(size, seed, options, attempts),
    grade: gradePyramids,
  }),
}
