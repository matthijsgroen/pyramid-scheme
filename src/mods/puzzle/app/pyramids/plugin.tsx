/* eslint-disable react-refresh/only-export-components -- side-effect registration file */
import { generatePuzzle } from "@/game/seeds/generatePuzzle"
import { registerFamily, type FamilyPlugin } from "@/app/families/familyRegistry"
import { isModEnabled } from "@/mods/registeredMods"
import type { PyramidsPuzzle as PyramidsGrid } from "@/mods/puzzle/game/pyramids/generatePyramids"
import { PYRAMIDS_META } from "@/mods/puzzle/game/pyramids/meta"
import { PyramidsPuzzle } from "./PyramidsPuzzle"

const PyramidsComponent: FamilyPlugin<PyramidsGrid>["Component"] = ({ puzzle, ctx, onSolved, onCancel }) => (
  <PyramidsPuzzle
    puzzle={puzzle}
    difficulty={ctx.difficulty}
    role={ctx.role}
    theme={ctx.theme}
    room={ctx.address}
    onSolved={onSolved}
    onCancel={onCancel}
  />
)

if (isModEnabled("puzzle"))
  registerFamily({
    meta: PYRAMIDS_META,
    generate: (seed, ctx) => generatePuzzle<PyramidsGrid>(PYRAMIDS_META, seed, ctx),
    Component: PyramidsComponent,
  })
