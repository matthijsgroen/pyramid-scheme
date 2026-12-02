/* eslint-disable react-refresh/only-export-components -- side-effect registration file */
import { generatePuzzle } from "@/game/seeds/generatePuzzle"
import { registerFamily, type FamilyPlugin } from "@/app/families/familyRegistry"
import { isModEnabled } from "@/mods/registeredMods"
import type { TriosPuzzle as TriosDeal } from "@/mods/puzzle/game/trios/generateTrios"
import { TRIOS_META } from "@/mods/puzzle/game/trios/meta"
import { TriosPuzzle } from "./TriosPuzzle"

const TriosComponent: FamilyPlugin<TriosDeal>["Component"] = ({ puzzle, ctx, onSolved, onCancel }) => (
  <TriosPuzzle puzzle={puzzle} difficulty={ctx.difficulty} onSolved={onSolved} onCancel={onCancel} />
)

// Lab-only: the family is not in the mod's family list, so no site deals it.
if (isModEnabled("puzzle"))
  registerFamily({
    meta: TRIOS_META,
    generate: (seed, ctx) => generatePuzzle<TriosDeal>(TRIOS_META, seed, ctx),
    Component: TriosComponent,
  })
