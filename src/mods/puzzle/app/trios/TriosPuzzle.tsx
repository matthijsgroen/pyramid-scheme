import { useCallback, useState, type FC } from "react"
import { useTranslation } from "react-i18next"
import type { Difficulty } from "@/data/difficultyLevels"
import { usePuzzleState } from "@/mods/core/app/puzzleState"
import { useCelebration } from "@/mods/core/app/useCelebration"
import { useFrozenHint } from "@/mods/core/app/useFrozenHint"
import { PuzzleFamilyShell } from "@/mods/core/app/PuzzleFamilyShell"
import { hintIdleDelay } from "@/mods/core/app/useHintAvailability"
import { useTimeout } from "@/support/useTimeout"
import type { TriosPuzzle as TriosPuzzleData } from "@/mods/puzzle/game/trios/generateTrios"
import { createTriosState, isTriosSolved, nextTriosHint, tapTriosCard } from "@/mods/puzzle/game/trios/triosState"
import { TriosBoard, type TriosFlash } from "./TriosBoard"
import { TriosRules } from "./TriosRules"
import { useTriosControls } from "./triosControls"

type Props = {
  puzzle: TriosPuzzleData
  difficulty?: Difficulty
  onSolved: () => void
  onCancel: () => void
}

/** Long enough for a row's light to be seen; the board is usable again at once. */
const FLASH_MS = 900

/** Three lit cards that are not a trio stay lit for their head-shake, then go dark: an answer, not a penalty. */
const REFUSE_MS = 450

export const TriosPuzzle: FC<Props> = ({ puzzle, difficulty, onSolved, onCancel }) => {
  const { t } = useTranslation("common")
  const controls = useTriosControls()
  const [state, setState] = usePuzzleState(createTriosState, puzzle)
  const [flash, setFlash] = useState<TriosFlash>()
  const [clearFlashLater, cancelFlash] = useTimeout()
  // The card the last hint named, so asking again while its trio is still missing adds a partner.
  const [named, setNamed] = useState<number>()

  const { hint, freeze, drop } = useFrozenHint(() => nextTriosHint(puzzle, state, named))

  // Boxed rows catch the light one after another before the shell hears "solved" (puzzle-screens.md).
  const finished = isTriosSolved(puzzle, state)
  const celebration = useCelebration(finished, puzzle.trios.length)
  const celebrated = Math.round(celebration.progress * puzzle.trios.length)

  const show = (next: TriosFlash) => {
    setFlash(next)
    clearFlashLater(next.kind === "refused" ? REFUSE_MS : FLASH_MS, () => setFlash(undefined))
  }

  const hintText = useCallback(() => hint && t(`trios.hint.${hint.key}`), [hint, t])

  return (
    <PuzzleFamilyShell
      onSolved={onSolved}
      onCancel={onCancel}
      solved={celebration.done}
      finished={finished}
      onReset={() => {
        setState(createTriosState())
        cancelFlash()
        setFlash(undefined)
        setNamed(undefined)
      }}
      hint={hintText}
      idleMs={hintIdleDelay(difficulty)}
      onHintRevealed={() => {
        freeze()
        setNamed(nextTriosHint(puzzle, state, named)?.cards[0])
      }}
      onHintHidden={drop}
      title={t("trios.name")}
      goal={t("trios.goal")}
      rules={<TriosRules features={puzzle.features} />}
      controls={controls}
    >
      {({ reportInput, hintVisible, boardInput }) => (
        <TriosBoard
          puzzle={puzzle}
          state={state}
          hinted={hintVisible ? hint?.cards : undefined}
          flash={flash}
          celebrated={celebrated}
          boardInput={boardInput}
          onTapCard={card => {
            if (finished) return
            const { state: next, tap } = tapTriosCard(puzzle, state, card)
            // Only a new row changes the board; lighting a card, a refusal or a row lit again is a look.
            reportInput(tap.kind === "found" ? "move" : "look")
            if (tap.kind === "again") show({ kind: "again", row: tap.row, nonce: Date.now() })
            if (tap.kind === "refused") show({ kind: "refused", cards: tap.cards, nonce: Date.now() })
            if (tap.kind === "picked" || tap.kind === "found") {
              cancelFlash()
              setFlash(undefined)
            }
            setState(next)
          }}
        />
      )}
    </PuzzleFamilyShell>
  )
}
