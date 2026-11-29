import { useMemo, type FC } from "react"
import { SUMPLETE_META } from "@/mods/puzzle/game/sumplete/meta"
import { numberFaceFor } from "../numberFaces"
import { useFrozenHint } from "@/mods/core/app/useFrozenHint"
import { classifyItemMove, cycleDecision, openItems } from "@/mods/core/app/markMoveEffect"
import { usePuzzleState } from "@/mods/core/app/puzzleState"
import { useTranslation } from "react-i18next"
import { SumpleteBoard } from "@/mods/puzzle/app/sumplete/SumpleteBoard"
import { SumpleteRules } from "@/mods/puzzle/app/sumplete/SumpleteRules"
import { useSumpleteControls } from "@/mods/puzzle/app/sumplete/sumpleteControls"
import { buildSumpleteHint } from "@/mods/puzzle/app/sumplete/sumpleteHint"
import { computeColLines, computeRowLines, isSumpleteSolved } from "@/mods/puzzle/game/sumplete/sumpleteStatus"
import { createSumpleteState, toggleSumpleteCell } from "@/mods/puzzle/game/sumplete/sumpleteState"
import type { SumpleteMark } from "@/mods/puzzle/game/sumplete/techniques"
import type { SumpleteGrid } from "@/mods/puzzle/game/sumplete/generateSumplete"
import { useCelebration } from "@/mods/core/app/useCelebration"
import { PuzzleFamilyShell } from "@/mods/core/app/PuzzleFamilyShell"
import { hintIdleDelay } from "@/mods/core/app/useHintAvailability"
import type { Difficulty } from "@/data/difficultyLevels"

/** The tap cycle (toggleSumpleteCell): a keep is reached through a strike. */
const CYCLE: readonly SumpleteMark[] = ["unknown", "strike", "keep"]

type Props = {
  puzzle: SumpleteGrid
  difficulty?: Difficulty
  /** The pool this room was allocated for, the ambience its site authored, and which room it is. */
  role?: string | string[]
  theme?: string
  room?: string
  onSolved: () => void
  onCancel: () => void
}

const cellMark = (cells: SumpleteMark[][], key: string): SumpleteMark => {
  const [row, col] = key.split(",").map(Number)
  return cells[row][col]
}

export const SumpletePuzzle: FC<Props> = ({ puzzle, difficulty, role, theme, room, onSolved, onCancel }) => {
  const face = numberFaceFor(SUMPLETE_META.faces, role, theme, room)
  const { t } = useTranslation("common")
  const controls = useSumpleteControls()
  const { grid, rowTargets, colTargets, solution, techniqueCap } = puzzle
  const [state, setState] = usePuzzleState(() => createSumpleteState(grid.length), puzzle)

  const rows = computeRowLines(grid, state.cells, rowTargets)
  const cols = computeColLines(grid, state.cells, colTargets)

  /**
   * The board finishes itself before the shell is told, by checking its own sums off: the row targets flare
   * top to bottom, then the column targets left to right.
   *
   * The shell freezes the board and starts its banner the moment it hears "solved", so the celebration has to
   * happen BEFORE that word is said (`puzzle-screens.md`) — the family reports the solve a beat later, and
   * input is refused for that beat, or a number toggled mid-run would land a solve on a board that is no
   * longer solved.
   *
   * **A tick is a LINE, and what flares is the TARGET.** The targets are what this board wins by — every row
   * and every column hitting its number — so a run down them is the board checking its own claim, in the two
   * directions the claim is made in. Flaring the numbers instead would celebrate the arithmetic rather than
   * the result, and the struck numbers are as much of the answer as the kept ones.
   *
   * Read off `progress` rather than `done`, so a run skipped for reduced motion never starts.
   */
  const finished = isSumpleteSolved(rows, cols)
  const lines = grid.length * 2
  const celebration = useCelebration(finished, lines)
  const checked = celebration.progress > 0 ? Math.round(celebration.progress * lines) : undefined

  // Derived on every change: whether there is a hint at all is what shows the button. What the player is
  // shown is the one from the moment they asked, held until a move ends it, so a hint that names several
  // numbers keeps naming the same ones while they are carried out.
  const available = useMemo(
    () => buildSumpleteHint({ grid, rowTargets, colTargets }, state.cells, solution, techniqueCap),
    [grid, rowTargets, colTargets, state.cells, solution, techniqueCap]
  )
  const { hint, freeze, drop } = useFrozenHint(() => available)
  const decisions = new Map([...(hint?.targets ?? [])].map(([cell, target]) => [cell, cycleDecision(CYCLE, target)]))
  const open = hint ? openItems(hint.cells, decisions, cell => cellMark(state.cells, cell)) : undefined

  return (
    <PuzzleFamilyShell
      onSolved={onSolved}
      onCancel={onCancel}
      solved={celebration.done}
      finished={finished}
      onReset={() => setState(createSumpleteState(grid.length))}
      // Two lines: the reason, then the move it asks for (`puzzle-screens.md`).
      hint={
        (available ?? hint) &&
        (() =>
          hint &&
          [
            t(`sumplete.hint.${hint.key}`, hint.params),
            hint.action && t(`sumplete.hint.action.${hint.action.key}`, { count: hint.action.count }),
          ]
            .filter(Boolean)
            .join("\n"))
      }
      onHintRevealed={freeze}
      onHintHidden={drop}
      idleMs={hintIdleDelay(difficulty)}
      title={t("sumplete.name")}
      goal={t("sumplete.goal")}
      rules={<SumpleteRules />}
      controls={controls}
    >
      {({ reportInput, hintVisible, boardInput }) => (
        <SumpleteBoard
          face={face}
          boardInput={boardInput}
          grid={grid}
          cells={state.cells}
          rows={rows}
          cols={cols}
          highlighted={hintVisible ? open : undefined}
          litLine={hintVisible ? hint?.line : undefined}
          checked={checked}
          onToggle={(row, col) => {
            if (finished) return // the board is finishing; nothing may change under the celebration
            const next = toggleSumpleteCell(state, row, col)
            const cell = `${row},${col}`
            reportInput(
              hint
                ? classifyItemMove(
                    hint.cells,
                    decisions,
                    next.cells[row][col] === state.cells[row][col] ? [] : [cell],
                    item => cellMark(state.cells, item),
                    item => cellMark(next.cells, item)
                  )
                : "move"
            )
            setState(next)
          }}
        />
      )}
    </PuzzleFamilyShell>
  )
}
