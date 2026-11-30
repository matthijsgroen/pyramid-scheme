import {
  createPyramidsBoard,
  firstPyramidsMistake,
  nextPyramidsStep,
  pyramidsCellKey,
  pyramidsClueKey,
  techniquesFor,
  type DemandId,
  type PyramidsCellRef,
  type PyramidsNotes,
  type PyramidsPuzzleData,
  type PyramidsStep,
  type PyramidsValues,
} from "@/mods/puzzle/game/pyramids/techniques"

export type PyramidsHint = {
  /** Translation key under `pyramids.hint`, plus the numbers that fill its slots. */
  key: string
  params: PyramidsStep["params"]
  cells: ReadonlySet<string>
  /** Edge numbers the reason reads, so "from this edge" has something to point to. */
  clues: ReadonlySet<string>
  /** The square the reason is about — where the cursor goes. */
  focus: PyramidsCellRef
}

const asHint = (step: PyramidsStep): PyramidsHint => ({
  key: [step.technique, step.variant].filter(Boolean).join("."),
  params: step.params,
  cells: new Set(step.cells.map(cell => pyramidsCellKey(cell.row, cell.col))),
  clues: new Set(step.clues.map(clue => pyramidsClueKey(clue.side, clue.index))),
  focus: step.cells[0],
})

/**
 * The next thing to say to the player: a wrong height or a wrong note first, otherwise the cheapest technique
 * inside the board's own cap. It names a square and a reason, never the whole answer (P6).
 */
export const buildPyramidsHint = (
  puzzle: PyramidsPuzzleData,
  values: PyramidsValues,
  notes: PyramidsNotes,
  solution: number[][],
  cap: DemandId
): PyramidsHint | undefined => {
  const mistake = firstPyramidsMistake(values, notes, solution)
  if (mistake)
    return {
      key: `mistake.${mistake.kind}`,
      params: {},
      cells: new Set([pyramidsCellKey(mistake.row, mistake.col)]),
      clues: new Set<string>(),
      focus: { row: mistake.row, col: mistake.col },
    }
  const step = nextPyramidsStep(puzzle, createPyramidsBoard(puzzle, values, notes), techniquesFor(cap))
  return step && asHint(step)
}
