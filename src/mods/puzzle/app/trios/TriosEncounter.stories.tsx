import type { Meta, StoryObj } from "@storybook/react-vite"
import { EncounterModal } from "@/app/SiteMap/EncounterModal"
import { generateTrios } from "@/mods/puzzle/game/trios/generateTrios"
import { TRIOS_CONFIG } from "@/mods/puzzle/game/trios/triosConfig"
import { TriosPuzzle } from "./TriosPuzzle"

// A tray of amulets in the frame it is met in: the cards on top, one row per trio below them.
const meta = {
  title: "Puzzle/TriosEncounter",
  component: EncounterModal,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof EncounterModal>

export default meta
type Story = StoryObj<typeof meta>

const story = (difficulty: "expert" | "master" | "wizard"): Story => ({
  args: { tileset: difficulty, children: null },
  render: () => (
    <EncounterModal tileset={difficulty}>
      <TriosPuzzle
        puzzle={generateTrios(1, TRIOS_CONFIG[difficulty])}
        difficulty={difficulty}
        onSolved={() => {}}
        onCancel={() => {}}
      />
    </EncounterModal>
  ),
})

export const Expert = story("expert")
export const Master = story("master")
export const Wizard = story("wizard")
