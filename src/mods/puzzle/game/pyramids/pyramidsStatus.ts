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
}

// Live feedback with nothing to read: a repeat shows the moment it is written, and an edge number turns the
// moment its line is full and seen differently.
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
  for (const side of SIDES)
    puzzle.clues[side].forEach((clue, index) => {
      if (clue === undefined) return
      const heights = sightLine(size, side, index).map(cell => values[cell.row][cell.col])
      if (heights.some(height => height === undefined)) return
      if (visibleCount(heights as number[]) !== clue) clues.add(pyramidsClueKey(side, index))
    })

  return { cells, clues }
}

export const isPyramidsSolved = (puzzle: PyramidsPuzzleData, values: PyramidsValues): boolean => {
  if (!values.every(row => row.every(value => value !== undefined))) return false
  const conflicts = pyramidsConflicts(puzzle, values)
  return conflicts.cells.size === 0 && conflicts.clues.size === 0
}
