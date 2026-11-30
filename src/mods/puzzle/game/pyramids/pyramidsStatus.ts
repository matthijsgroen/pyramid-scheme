import {
  SIDES,
  pyramidsCellKey,
  pyramidsClueKey,
  sightLine,
  visibleCount,
  type PyramidsPuzzleData,
  type PyramidsValues,
} from "./techniques"

export type PyramidsConflicts = {
  /** Cell keys showing a height that repeats in its row or column. */
  cells: ReadonlySet<string>
  /** Clue keys whose full line shows a different count. */
  clues: ReadonlySet<string>
  /** Clue keys whose full line shows exactly that count. */
  matched: ReadonlySet<string>
}

// Live feedback with nothing to read: a repeat shows the moment it is written, and an edge number answers the
// moment its line is full: matched or seen differently.
export const pyramidsConflicts = (puzzle: PyramidsPuzzleData, values: PyramidsValues): PyramidsConflicts => {
  const { size } = puzzle
  const cells = new Set<string>()
  for (let i = 0; i < size; i++)
    for (let j = 0; j < size; j++)
      for (let k = j + 1; k < size; k++) {
        if (values[i][j] !== undefined && values[i][j] === values[i][k]) {
          cells.add(pyramidsCellKey(i, j))
          cells.add(pyramidsCellKey(i, k))
        }
        if (values[j][i] !== undefined && values[j][i] === values[k][i]) {
          cells.add(pyramidsCellKey(j, i))
          cells.add(pyramidsCellKey(k, i))
        }
      }

  const clues = new Set<string>()
  const matched = new Set<string>()
  for (const side of SIDES)
    puzzle.clues[side].forEach((clue, index) => {
      if (clue === undefined) return
      const heights = sightLine(size, side, index).map(cell => values[cell.row][cell.col])
      if (heights.some(height => height === undefined)) return
      const key = pyramidsClueKey(side, index)
      if (visibleCount(heights as number[]) === clue) matched.add(key)
      else clues.add(key)
    })

  return { cells, clues, matched }
}

export const isPyramidsSolved = (puzzle: PyramidsPuzzleData, values: PyramidsValues): boolean => {
  if (!values.every(row => row.every(value => value !== undefined))) return false
  const conflicts = pyramidsConflicts(puzzle, values)
  return conflicts.cells.size === 0 && conflicts.clues.size === 0
}
