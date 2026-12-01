import { seedable, type FamilyMeta } from "@/game/families/familyMeta"
import { CANAL_CONFIG } from "./canalConfig"
import { generateCanal, gradeCanal } from "./generateCanal"

export const CANAL_META: FamilyMeta = {
  id: "canal",
  ownerMod: "puzzle",
  // Only the bench tag: no role, so no site could ask for it even if it were dealt. Lab-only because it is not
  // in `puzzleMod.families`; it debuts at expert (PUZZLE_FAMILIES.md, debut cadence) once it goes into the world.
  tags: ["puzzle"],
  themes: ["default"],
  // Every tier of canal.md's table is playable in the lab, so the designer can time each one.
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
