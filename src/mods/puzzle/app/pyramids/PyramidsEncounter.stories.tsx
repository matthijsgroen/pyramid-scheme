import type { Meta, StoryObj } from "@storybook/react-vite"
import { EncounterModal } from "@/app/SiteMap/EncounterModal"
import { generatePyramids } from "@/mods/puzzle/game/pyramids/generatePyramids"
import { PYRAMIDS_CONFIG } from "@/mods/puzzle/game/pyramids/pyramidsConfig"
import { PyramidsPuzzle } from "./PyramidsPuzzle"

// A pyramid field in the frame it is met in: heights set from the same pad futoshiki uses, the edge numbers
// around the squares.
const meta = {
  title: "Puzzle/PyramidsEncounter",
  component: EncounterModal,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof EncounterModal>

export default meta
type Story = StoryObj<typeof meta>

const story = (difficulty: "expert" | "master" | "wizard", theme?: string, role?: string): Story => {
  const { size, ...options } = PYRAMIDS_CONFIG[difficulty]
  return {
    args: { tileset: difficulty, children: null },
    render: () => (
      <EncounterModal tileset={difficulty}>
        <PyramidsPuzzle
          puzzle={generatePyramids(size, 1, options)}
          difficulty={difficulty}
          theme={theme}
          role={role}
          onSolved={() => {}}
          onCancel={() => {}}
        />
      </EncounterModal>
    ),
  }
}

export const Expert = story("expert")
export const Master = story("master")
export const Wizard = story("wizard")
export const Nile = story("expert", undefined, "water")
