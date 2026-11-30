import {
  SIDES,
  pyramidsCellKey,
  pyramidsClueKey,
  sightLine,
  type PyramidsPuzzleData,
  type PyramidsValues,
} from "./techniques"

export type PyramidsConflicts = {
  /** Cell keys showing a height that repeats in its row or column. */
  cells: ReadonlySet<string>
  /** Clue keys the line already contradicts, as seen from that edge. */
  clues: ReadonlySet<string>
  /** Clue keys the line already satisfies, as seen from that edge. */
  matched: ReadonlySet<string>
}

/**
 * What an edge number says about the squares in front of it, read by sight: only the filled run from the edge
 * counts, and the tallest pyramid ends the reading, since nothing behind it can be seen.
 *
 * Reaching the tallest settles it either way. Before that the count can only grow, so a run already showing
 * more than the number is broken; anything else is still open.
 */
export const readEdge = (
  heights: readonly (number | undefined)[],
  clue: number,
  size: number
): "matched" | "broken" | "open" => {
  let tallest = 0
  let seen = 0
  for (const height of heights) {
    if (height === undefined) break
    if (height > tallest) {
      tallest = height
      seen++
    }
    if (seen > clue) return "broken"
    if (height === size) return seen === clue ? "matched" : "broken"
  }
  return "open"
}

// Live feedback with nothing to read: a repeat shows the moment it is written, and an edge number answers as
// soon as what can be seen from it is settled (`readEdge`).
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
      const verdict = readEdge(
        sightLine(size, side, index).map(cell => values[cell.row][cell.col]),
        clue,
        size
      )
      if (verdict === "matched") matched.add(pyramidsClueKey(side, index))
      if (verdict === "broken") clues.add(pyramidsClueKey(side, index))
    })

  return { cells, clues, matched }
}

export const isPyramidsSolved = (puzzle: PyramidsPuzzleData, values: PyramidsValues): boolean => {
  if (!values.every(row => row.every(value => value !== undefined))) return false
  const conflicts = pyramidsConflicts(puzzle, values)
  return conflicts.cells.size === 0 && conflicts.clues.size === 0
}
