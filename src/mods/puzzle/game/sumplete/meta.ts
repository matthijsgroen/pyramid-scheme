import { EVERY_THEME, NUMBER_BOARD_FACES, seedable, type FamilyMeta } from "@/game/families/familyMeta"
import { generateSumplete, gradeSumplete } from "./generateSumplete"
import { resolveSumpleteOptions } from "./sumpleteConfig"

export const SUMPLETE_META: FamilyMeta = {
  id: "sumplete",
  ownerMod: "puzzle",
  tags: ["puzzle", ...EVERY_THEME],
  faces: NUMBER_BOARD_FACES,
  themes: ["default", "nile", "lamplight", "lapis"],
  minTier: "junior",
  icon: "🔢",
  color: "blue",
  rewardPriority: 60, // fills only once treasure's guaranteed slots are spoken for
  seedable: seedable({
    resolveOptions: resolveSumpleteOptions,
    generate: (seed, { size, ...options }, attempts) => generateSumplete(size, seed, options, attempts),
    grade: gradeSumplete,
  }),
}
