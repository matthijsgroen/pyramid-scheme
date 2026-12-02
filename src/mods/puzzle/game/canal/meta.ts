import { seedable, type FamilyMeta } from "@/game/families/familyMeta"
import { CANAL_CONFIG } from "./canalConfig"
import { generateCanal, gradeCanal } from "./generateCanal"

export const CANAL_META: FamilyMeta = {
  id: "canal",
  ownerMod: "puzzle",
  // Only the bench tag: no role, so no site could ask for it even if it were dealt. Lab-only because it is not
  // in `puzzleMod.families`.
  tags: ["puzzle"],
  themes: ["default"],
  // Every tier of canal.md's table is playable in the lab, so each one can be timed. It debuts in the world at
  // expert on the 7×7 board (canal.md, where it debuts), and moving it there sets this to "expert".
  minTier: "starter",
  icon: "🌊",
  color: "sky",
  rewardPriority: 60,
  seedable: seedable({
    resolveOptions: ({ difficulty }) => CANAL_CONFIG[difficulty ?? "starter"],
    generate: (seed, options, attempts) => generateCanal(seed, options, attempts),
    grade: gradeCanal,
  }),
}
