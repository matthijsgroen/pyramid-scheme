import { describe, expect, it } from "vitest"
import {
  countPyramidsSolutions,
  createPyramidsBoard,
  firstPyramidsMistake,
  nextPyramidsStep,
  readClues,
  solvePyramidsByTechniques,
  techniquesFor,
  visibleCount,
  type PyramidsClues,
  type PyramidsPuzzleData,
} from "./techniques"

const blank = (size: number) => Array.from({ length: size }, () => new Array<number | undefined>(size).fill(undefined))

const noClues = (size: number): PyramidsClues => ({
  top: new Array(size).fill(undefined),
  bottom: new Array(size).fill(undefined),
  left: new Array(size).fill(undefined),
  right: new Array(size).fill(undefined),
})

const withClues = (size: number, set: Partial<Record<keyof PyramidsClues, Record<number, number>>>) => {
  const clues = noClues(size)
  for (const [side, entries] of Object.entries(set))
    for (const [index, clue] of Object.entries(entries)) clues[side as keyof PyramidsClues][Number(index)] = clue
  return clues
}

const puzzleOf = (size: number, clues: PyramidsClues): PyramidsPuzzleData => ({ size, givens: blank(size), clues })

const stepOn = (puzzle: PyramidsPuzzleData, allowed: Parameters<typeof nextPyramidsStep>[2]) =>
  nextPyramidsStep(puzzle, createPyramidsBoard(puzzle, puzzle.givens), allowed)

const CYCLIC = [
  [1, 2, 3, 4],
  [2, 3, 4, 1],
  [3, 4, 1, 2],
  [4, 1, 2, 3],
]

describe("reading the edge", () => {
  it("counts a pyramid only when it stands taller than every one before it", () => {
    expect(visibleCount([1, 2, 3, 4])).toBe(4)
    expect(visibleCount([4, 1, 2, 3])).toBe(1)
    expect(visibleCount([2, 1, 4, 3])).toBe(2)
  })

  it("reads each side from its own end", () => {
    const clues = readClues(CYCLIC)
    expect(clues.left).toEqual([4, 3, 2, 1])
    expect(clues.right).toEqual([1, 2, 2, 2])
    expect(clues.top).toEqual([4, 3, 2, 1])
  })
})

describe("the ladder", () => {
  it("edge one puts the tallest first", () => {
    const step = stepOn(puzzleOf(4, withClues(4, { right: { 2: 1 } })), ["edgeOne"])
    expect(step?.decisions).toEqual([{ kind: "place", row: 2, col: 3, value: 4 }])
  })

  it("edge full puts the line in rising order", () => {
    const step = stepOn(puzzleOf(4, withClues(4, { bottom: { 1: 4 } })), ["edgeFull"])
    expect(step?.decisions).toEqual([
      { kind: "place", row: 3, col: 1, value: 1 },
      { kind: "place", row: 2, col: 1, value: 2 },
      { kind: "place", row: 1, col: 1, value: 3 },
      { kind: "place", row: 0, col: 1, value: 4 },
    ])
  })

  it("a sight limit caps every height near the edge", () => {
    const puzzle = puzzleOf(5, withClues(5, { left: { 0: 3 } }))
    const board = createPyramidsBoard(puzzle, puzzle.givens)
    const step = nextPyramidsStep(puzzle, board, ["sightLimit"])
    expect(step?.cells).toEqual([{ row: 0, col: 0 }])
    expect(step?.params).toMatchObject({ clue: 3, bound: 3 })
    expect(step?.decisions).toEqual([{ kind: "eliminate", row: 0, col: 0, values: [4, 5] }])
  })

  it("an opposite pair of twos keeps the tallest off both ends", () => {
    const puzzle = puzzleOf(4, withClues(4, { left: { 0: 2 }, right: { 0: 2 } }))
    const board = createPyramidsBoard(puzzle, puzzle.givens)
    const eliminated = new Map<number, number[]>()
    for (let pass = 0; pass < 4; pass++) {
      const step = nextPyramidsStep(puzzle, board, ["oppositePair"])
      if (!step) break
      for (const decision of step.decisions)
        if (decision.kind === "eliminate") {
          eliminated.set(decision.col, decision.values)
          for (const value of decision.values) board.candidates[decision.row][decision.col].delete(value)
        }
    }
    expect(eliminated.get(0)).toContain(4)
    expect(eliminated.get(3)).toContain(4)
  })

  it("never reaches past the cap it is given", () => {
    expect(techniquesFor("sightLimit")).not.toContain("nakedSingle")
    expect(techniquesFor("lastOne")).toEqual(["edgeOne", "edgeFull", "nakedSingle", "hiddenSingle", "sightLimit"])
    expect(techniquesFor("caseSplit")).toContain("caseSplit")
  })

  it("settles a board whose every edge is shown onto the square it was read from", () => {
    const puzzle = { size: 4, givens: blank(4), clues: readClues(CYCLIC) }
    const result = solvePyramidsByTechniques(puzzle)
    expect(result.settled).toBe(true)
    expect(result.values).toEqual(CYCLIC)
  })
})

describe("counting answers", () => {
  it("finds the one answer of a fully read board", () => {
    expect(countPyramidsSolutions({ size: 4, givens: blank(4), clues: readClues(CYCLIC) })).toBe(1)
  })

  it("stops at the limit on a board with nothing to read", () => {
    expect(countPyramidsSolutions(puzzleOf(4, noClues(4)), 2)).toBe(2)
  })
})

describe("the first mistake", () => {
  it("is a wrong height before a wrong note", () => {
    const values = blank(4)
    values[1][1] = 1
    const notes = CYCLIC.map(row => row.map(() => [] as number[]))
    notes[0][0] = [2, 3]
    expect(firstPyramidsMistake(values, notes, CYCLIC)).toEqual({ row: 1, col: 1, kind: "value" })
    values[1][1] = undefined
    expect(firstPyramidsMistake(values, notes, CYCLIC)).toEqual({ row: 0, col: 0, kind: "note" })
  })
})
