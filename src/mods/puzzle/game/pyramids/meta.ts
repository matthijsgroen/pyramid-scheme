import { EVERY_THEME, NUMBER_BOARD_FACES, seedable, type FamilyMeta } from "@/game/families/familyMeta"
import { generatePyramids, gradePyramids } from "./generatePyramids"
import { PYRAMIDS_CONFIG } from "./pyramidsConfig"

export const PYRAMIDS_META: FamilyMeta = {
  id: "pyramids",
  ownerMod: "puzzle",
  // A board of bare numbers reads as no place in particular, so it stands in every theme.
  tags: ["puzzle", ...EVERY_THEME],
  faces: NUMBER_BOARD_FACES,
  themes: ["default", "nile", "lamplight", "lapis"],
  minTier: "expert",
  icon: "🔺",
  color: "amber",
  rewardPriority: 60,
  seedable: seedable({
    resolveOptions: ({ difficulty }) => PYRAMIDS_CONFIG[difficulty ?? "expert"],
    generate: (seed, { size, ...options }, attempts) => generatePyramids(size, seed, options, attempts),
    grade: gradePyramids,
  }),
}
