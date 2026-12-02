/* eslint-disable react-refresh/only-export-components -- side-effect registration file */
import { generatePuzzle } from "@/game/seeds/generatePuzzle"
import { registerFamily, type FamilyPlugin } from "@/app/families/familyRegistry"
import { isModEnabled } from "@/mods/registeredMods"
import type { CanalPuzzle as CanalBoardData } from "@/mods/puzzle/game/canal/generateCanal"
import { CANAL_META } from "@/mods/puzzle/game/canal/meta"
import { CanalPuzzle } from "./CanalPuzzle"

const CanalComponent: FamilyPlugin<CanalBoardData>["Component"] = ({ puzzle, ctx, onSolved, onCancel }) => (
  <CanalPuzzle puzzle={puzzle} difficulty={ctx.difficulty} onSolved={onSolved} onCancel={onCancel} />
)

if (isModEnabled("puzzle"))
  registerFamily({
    meta: CANAL_META,
    generate: (seed, ctx) => generatePuzzle<CanalBoardData>(CANAL_META, seed, ctx),
    Component: CanalComponent,
  })
