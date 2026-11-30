import type { Grade } from "@/game/families/familyMeta"
import { mulberry32, shuffle } from "@/game/random"
import {
  SIDES,
  countPyramidsSolutions,
  readClues,
  solvePyramidsByTechniques,
  techniquesFor,
  type DemandId,
  type PyramidsClues,
  type PyramidsPuzzleData,
  type PyramidsSide,
} from "./techniques"

export type PyramidsPuzzle = PyramidsPuzzleData & {
  solution: number[][]
  /** Carried so hints stay inside the same ladder the board was accepted under. */
  techniqueCap: DemandId
}

export type PyramidsOptions = {
  /** The highest rung a board may demand. */
  techniqueCap?: DemandId
  /** Rungs the finished board must actually reach for; any one of them satisfies the gate. */
  requires?: DemandId[]
  /** Thinning stops once this few edge numbers are left — a gentle tier keeps most of the ring. */
  keepClues?: number
  /** The most case splits a solve may take: each one is a line of what-ifs the player runs in their head. */
  maxCaseSplits?: number
}

// Generation is build-then-thin (PUZZLE_FAMILIES.md (Pyramids, seen from the edge)): draw a Latin square, read every edge count off
// it, then take edge numbers away for as long as the technique solver still finishes unaided. Givens inside
// the grid only where the full ring alone does not settle the board.
const MAX_ATTEMPTS = 200

const solutionSquare = (size: number, random: () => number): number[][] => {
  const grid = Array.from({ length: size }, () => new Array<number>(size).fill(0))
  const fill = (index: number): boolean => {
    if (index === size * size) return true
    const row = Math.floor(index / size)
    const col = index % size
    for (const value of shuffle(
      Array.from({ length: size }, (_, i) => i + 1),
      random
    )) {
      if (grid[row].includes(value) || grid.some(cells => cells[col] === value)) continue
      grid[row][col] = value
      if (fill(index + 1)) return true
      grid[row][col] = 0
    }
    return false
  }
  fill(0)
  return grid
}

type Slot = { side: PyramidsSide; index: number }

const clueCount = (clues: PyramidsClues): number =>
  SIDES.reduce((total, side) => total + clues[side].filter(clue => clue !== undefined).length, 0)

const without = (clues: PyramidsClues, slot: Slot): PyramidsClues => ({
  ...clues,
  [slot.side]: clues[slot.side].map((clue, index) => (index === slot.index ? undefined : clue)),
})

/** Whether the loop below would have kept this board, and what the ladder needed to settle it. */
export const gradePyramids = (board: PyramidsPuzzle, options: PyramidsOptions = {}): Grade | null => {
  const { techniqueCap = "caseSplit", requires, maxCaseSplits } = options
  const result = solvePyramidsByTechniques(board, techniquesFor(techniqueCap))
  if (!result.settled) return null
  if (requires?.length && !(result.deepest && requires.includes(result.deepest))) return null
  if (maxCaseSplits !== undefined && result.steps.filter(step => step.technique === "caseSplit").length > maxCaseSplits)
    return null
  if (countPyramidsSolutions(board) !== 1) return null
  return { steps: result.steps.length, deepest: result.deepest }
}

export const generatePyramids = (
  size: number,
  seed: number,
  options: PyramidsOptions = {},
  attempts: number = MAX_ATTEMPTS
): PyramidsPuzzle => {
  const { techniqueCap = "caseSplit", keepClues = 0 } = options
  const allowed = techniquesFor(techniqueCap)
  for (let attempt = 0; attempt < attempts; attempt++) {
    const random = mulberry32(seed * 7919 + attempt)
    const solution = solutionSquare(size, random)
    let clues = readClues(solution)
    const givens: (number | undefined)[][] = Array.from({ length: size }, () =>
      new Array<number | undefined>(size).fill(undefined)
    )

    // The full ring does not always settle a board on a gentle ladder; a given is the smallest concession.
    let settled = solvePyramidsByTechniques({ size, givens, clues }, allowed)
    while (!settled.settled && givens.flat().filter(value => value !== undefined).length < size) {
      const open = givens.flatMap((cells, row) =>
        cells.flatMap((value, col) =>
          value === undefined && settled.values[row][col] === undefined ? [{ row, col }] : []
        )
      )
      if (!open.length) break
      const pick = open[Math.floor(random() * open.length)]
      givens[pick.row][pick.col] = solution[pick.row][pick.col]
      settled = solvePyramidsByTechniques({ size, givens, clues }, allowed)
    }
    if (!settled.settled) continue

    // Givens go first: the edge is this family, and a given left standing would let the ring thin past
    // what it should carry.
    let kept = givens
    for (const cell of shuffle(
      givens.flatMap((cells, row) => cells.flatMap((value, col) => (value !== undefined ? [{ row, col }] : []))),
      random
    )) {
      const trial = kept.map(cells => [...cells])
      trial[cell.row][cell.col] = undefined
      if (solvePyramidsByTechniques({ size, givens: trial, clues }, allowed).settled) kept = trial
    }

    const slots: Slot[] = SIDES.flatMap(side => Array.from({ length: size }, (_, index) => ({ side, index })))
    for (const slot of shuffle(slots, random)) {
      if (clueCount(clues) <= keepClues) break
      const trial = without(clues, slot)
      if (solvePyramidsByTechniques({ size, givens: kept, clues: trial }, allowed).settled) clues = trial
    }

    const board: PyramidsPuzzle = { size, givens: kept, clues, solution, techniqueCap }
    if (!gradePyramids(board, options)) continue
    return board
  }
  throw new Error(`generatePyramids: no board meeting the tier's gates (size=${size}, seed=${seed})`)
}
