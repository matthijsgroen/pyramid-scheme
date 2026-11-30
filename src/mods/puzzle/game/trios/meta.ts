import { seedable, type FamilyMeta } from "@/game/families/familyMeta"
import { generateTrios, gradeTrios } from "./generateTrios"
import { TRIOS_CONFIG } from "./triosConfig"

export const TRIOS_META: FamilyMeta = {
  id: "trios",
  ownerMod: "puzzle",
  // Only the bench tag: no role, so no site could ask for it even if it were dealt. Lab-only because it is
  // not in `puzzleMod.families`.
  tags: ["puzzle"],
  themes: ["default"],
  minTier: "expert",
  icon: "🧿",
  color: "sky",
  rewardPriority: 60,
  seedable: seedable({
    resolveOptions: ({ difficulty }) => TRIOS_CONFIG[difficulty ?? "expert"],
    generate: (seed, options, attempts) => generateTrios(seed, options, attempts),
    grade: gradeTrios,
  }),
}
