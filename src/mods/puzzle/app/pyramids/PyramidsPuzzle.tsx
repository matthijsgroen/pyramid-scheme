import { useMemo, useState, type FC } from "react"
import { useTranslation } from "react-i18next"
import { padKeys, type PadPick } from "@/mods/puzzle/app/padKeys"
import { usePuzzleState } from "@/mods/core/app/puzzleState"
import { useFrozenHint } from "@/mods/core/app/useFrozenHint"
import { useCelebration } from "@/mods/core/app/useCelebration"
import { PuzzleFamilyShell } from "@/mods/core/app/PuzzleFamilyShell"
import { hintIdleDelay, type InputEffect } from "@/mods/core/app/useHintAvailability"
import type { Difficulty } from "@/data/difficultyLevels"
import { FutoshikiPad } from "@/mods/puzzle/app/futoshiki/FutoshikiPad"
import { useFutoshikiControls } from "@/mods/puzzle/app/futoshiki/futoshikiControls"
import { useFutoshikiEntry } from "@/mods/puzzle/app/futoshiki/useFutoshikiEntry"
import {
  type FutoshikiState,
  canUndoFutoshiki,
  clearFutoshikiCell,
  createFutoshikiState,
  futoshikiNotes,
  futoshikiValues,
  setFutoshikiValue,
  toggleFutoshikiNote,
  undoFutoshikiMove,
} from "@/mods/puzzle/game/futoshiki/futoshikiState"
import { strandedNotes } from "@/mods/puzzle/game/futoshiki/futoshikiStatus"
import type { PyramidsPuzzle as PyramidsPuzzleData } from "@/mods/puzzle/game/pyramids/generatePyramids"
import { isPyramidsSolved, pyramidsConflicts } from "@/mods/puzzle/game/pyramids/pyramidsStatus"
import { PYRAMIDS_META } from "@/mods/puzzle/game/pyramids/meta"
import { numberFaceFor } from "../numberFaces"
import { PyramidsBoard } from "./PyramidsBoard"
import { PyramidsRules } from "./PyramidsRules"
import { buildPyramidsHint } from "./pyramidsHint"

type Props = {
  puzzle: PyramidsPuzzleData
  difficulty?: Difficulty
  /** The pool this room was allocated for, the ambience its site authored, and which room it is. */
  role?: string | string[]
  theme?: string
  room?: string
  onSolved: () => void
  onCancel: () => void
}

/** Which heights already stand in every row, so the pad can dim what is spent. */
const exhaustedNumbers = (values: (number | undefined)[][], size: number): ReadonlySet<number> => {
  const counts = new Map<number, number>()
  for (const row of values)
    for (const value of row) if (value !== undefined) counts.set(value, (counts.get(value) ?? 0) + 1)
  return new Set([...counts].filter(([, count]) => count >= size).map(([value]) => value))
}

// The board is a Latin square like futoshiki's, so it keeps futoshiki's squares, pad, entry and undo; only the
// clues around it and the pyramid drawn in each square are its own. A sign-free futoshiki is the grid it
// shares.
const asLatinSquare = (puzzle: PyramidsPuzzleData) => ({ size: puzzle.size, givens: puzzle.givens, constraints: [] })

export const PyramidsPuzzle: FC<Props> = ({ puzzle, difficulty, role, theme, room, onSolved, onCancel }) => {
  const { t } = useTranslation("common")
  const face = numberFaceFor(PYRAMIDS_META.faces, role, theme, room)
  const { size, solution, techniqueCap } = puzzle
  const latin = useMemo(() => asLatinSquare(puzzle), [puzzle])
  const controls = useFutoshikiControls(size)
  const [state, setState] = usePuzzleState(() => createFutoshikiState(latin), puzzle)
  const { selected, pencil, selectCell, focusCell, togglePencil, clearSelection } = useFutoshikiEntry()
  const [picked, setPicked] = useState<PadPick>()

  const values = useMemo(() => futoshikiValues(state), [state])
  const exhausted = exhaustedNumbers(values, size)
  const conflicts = useMemo(() => pyramidsConflicts(puzzle, values), [puzzle, values])
  const stranded = useMemo(() => strandedNotes(latin, values, futoshikiNotes(state)), [latin, values, state])
  const available = useMemo(
    () => buildPyramidsHint(puzzle, futoshikiValues(state), futoshikiNotes(state), solution, techniqueCap),
    [puzzle, state, solution, techniqueCap]
  )
  const { hint, freeze, drop } = useFrozenHint(() => available)

  // The finish counts up like futoshiki's, and here it reads as the field rising: every pyramid starts one
  // tier tall and grows a tier per beat until it stands at its own height.
  const finished = isPyramidsSolved(puzzle, values)
  const celebration = useCelebration(finished, size)
  const counted = celebration.progress > 0 ? Math.round(celebration.progress * size) : undefined

  const apply = (next: FutoshikiState, row: number, col: number, reportInput: (effect: InputEffect) => void) => {
    reportInput(next.cells[row][col] === state.cells[row][col] ? "look" : "move")
    setState(next)
  }

  const enterNumber = (value: number, reportInput: (effect: InputEffect) => void, at = selected) => {
    if (!at) return
    const { row, col } = at
    const next = pencil ? toggleFutoshikiNote(state, row, col, value) : setFutoshikiValue(state, row, col, value)
    apply(next, row, col, reportInput)
  }

  const erase = (reportInput: (effect: InputEffect) => void, at = selected) => {
    if (finished || !at) return
    apply(clearFutoshikiCell(state, at.row, at.col), at.row, at.col, reportInput)
  }

  const togglePencilMode = (reportInput: (effect: InputEffect) => void) => {
    reportInput("look")
    togglePencil()
  }

  const keysFor = (reportInput: (effect: InputEffect) => void) =>
    padKeys({
      size,
      picked,
      exhausted,
      onPick: setPicked,
      onValue: (value, at) => {
        if (finished) return
        focusCell(at.row, at.col)
        enterNumber(value, reportInput, at)
      },
      onErase: at => {
        focusCell(at.row, at.col)
        erase(reportInput, at)
      },
      onTogglePencil: () => togglePencilMode(reportInput),
    })

  return (
    <PuzzleFamilyShell
      onSolved={onSolved}
      onCancel={onCancel}
      solved={celebration.done}
      finished={finished}
      onReset={() => {
        setState(createFutoshikiState(latin))
        clearSelection()
      }}
      undo={{ onPress: () => setState(undoFutoshikiMove), enabled: canUndoFutoshiki(state) && !finished }}
      hint={(available ?? hint) && (() => hint && t(`pyramids.hint.${hint.key}`, hint.params))}
      idleMs={hintIdleDelay(difficulty)}
      onHintRevealed={() => {
        freeze()
        if (available) focusCell(available.focus.row, available.focus.col)
      }}
      onHintHidden={drop}
      title={t("pyramids.name")}
      goal={t("pyramids.goal")}
      rules={<PyramidsRules />}
      controls={controls}
    >
      {({ reportInput, hintVisible, boardInput }) => (
        <>
          <PyramidsBoard
            face={face}
            boardInput={boardInput}
            padKeys={keysFor(reportInput)}
            onCursor={(row, col) => {
              if (finished) return
              reportInput("look")
              focusCell(row, col)
            }}
            puzzle={puzzle}
            cells={state.cells}
            conflicts={conflicts}
            stranded={stranded}
            selected={selected}
            highlighted={hintVisible ? hint?.cells : undefined}
            litClues={hintVisible ? hint?.clues : undefined}
            counted={counted}
            onSelect={(row, col) => {
              if (finished) return
              reportInput("look")
              selectCell(row, col)
            }}
          />
          <FutoshikiPad
            face={face}
            size={size}
            pencil={pencil}
            exhausted={exhausted}
            disabled={!selected || finished}
            picked={picked}
            onNumber={value => enterNumber(value, reportInput)}
            onErase={() => erase(reportInput)}
            onTogglePencil={() => togglePencilMode(reportInput)}
          />
        </>
      )}
    </PuzzleFamilyShell>
  )
}
