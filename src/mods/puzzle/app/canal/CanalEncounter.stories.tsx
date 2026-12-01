import type { Meta, StoryObj } from "@storybook/react-vite"
import type { Difficulty } from "@/data/difficultyLevels"
import { EncounterModal } from "@/app/SiteMap/EncounterModal"
import { FIXTURE } from "@/mods/puzzle/game/canal/boards.fixture"
import { CanalPuzzle } from "./CanalPuzzle"

// A canal in the frame it is met in: the counts around the squares, the river and the field on the edge, and a
// channel dug by dragging from one to the other.
const meta = {
  title: "Puzzle/CanalEncounter",
  component: EncounterModal,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof EncounterModal>

export default meta
type Story = StoryObj<typeof meta>

const story = (difficulty: Difficulty): Story => ({
  args: { tileset: difficulty, children: null },
  render: () => (
    <EncounterModal tileset={difficulty}>
      <CanalPuzzle puzzle={FIXTURE[difficulty][0]} difficulty={difficulty} onSolved={() => {}} onCancel={() => {}} />
    </EncounterModal>
  ),
})

export const Starter = story("starter")
export const Junior = story("junior")
export const Expert = story("expert")
export const Master = story("master")
export const Wizard = story("wizard")
