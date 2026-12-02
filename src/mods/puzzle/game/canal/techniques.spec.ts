import { describe, expect, it } from "vitest"
import { edgeBetween, type CanalPuzzleData } from "./canal"
import {
  applyDecision,
  countCanalSolutions,
  createCanalBoard,
  nextCanalStep,
  readCounts,
  solveCanalByTechniques,
  techniquesFor,
  type CanalBoard,
  type DemandId,
} from "./techniques"

const e = (a: number, b: number) => edgeBetween(3, a, b)!

/** A 3×3 board whose counts are read off a channel through these cells. */
const boardOf = (path: number[], inlet: CanalPuzzleData["inlet"], outlet: CanalPuzzleData["outlet"]) => ({
  size: 3,
  inlet,
  outlet,
  ...readCounts(3, path),
  given: [] as number[],
})

// Across the top row, river in from the west and out to the east.
const TOP = boardOf([0, 1, 2], { cell: 0, side: "w" }, { cell: 2, side: "e" })
// The whole grid in a snake along the rows.
const SNAKE = boardOf([0, 1, 2, 5, 4, 3, 6, 7, 8], { cell: 0, side: "w" }, { cell: 8, side: "e" })

const dry = (puzzle: CanalPuzzleData, board: CanalBoard, ...cells: number[]) => {
  for (const cell of cells) applyDecision(puzzle, board, { kind: "cell", cell, to: "dry" })
  return board
}

const stepOn = (puzzle: CanalPuzzleData, board: CanalBoard, technique: DemandId) =>
  nextCanalStep(puzzle, board, [technique])

describe("the ladder", () => {
  it("line done: a row holding its count leaves the rest dry", () => {
    const step = stepOn(TOP, createCanalBoard(TOP, []), "lineDone")
    expect(step?.lines).toEqual([1])
    expect(step?.decisions).toEqual([3, 4, 5].map(cell => ({ kind: "cell", cell, to: "dry" })))
  })

  it("line full: a row owing as many as it has squares left digs them all", () => {
    const step = stepOn(TOP, createCanalBoard(TOP, []), "lineFull")
    expect(step?.lines).toEqual([0])
    expect(step?.params.count).toBe(1)
    expect(step?.decisions).toEqual([{ kind: "cell", cell: 1, to: "dug" }])
  })

  it("continue: a dug end with one way left goes that way", () => {
    const board = dry(TOP, createCanalBoard(TOP, []), 3)
    const step = stepOn(TOP, board, "continue")
    expect(step?.variant).toBe("end")
    expect(step?.decisions).toEqual([{ kind: "edge", edge: e(0, 1), to: "on" }])
  })

  it("dead end: a square with one way in and out stays dry", () => {
    const board = dry(SNAKE, createCanalBoard(SNAKE, []), 3)
    const step = stepOn(SNAKE, board, "deadEnd")
    expect(step?.decisions).toEqual([{ kind: "cell", cell: 6, to: "dry" }])
  })

  it("no loop: two ends of one piece are never joined", () => {
    const board = createCanalBoard(SNAKE, [e(1, 2), e(2, 5), e(4, 5)])
    const step = stepOn(SNAKE, board, "noLoop")
    expect(step?.variant).toBe("ring")
    expect(step?.decisions).toEqual([{ kind: "edge", edge: e(1, 4), to: "off" }])
  })

  it("no loop: the river's piece is not joined to the field's while squares are still owed", () => {
    const puzzle = boardOf([0, 1, 2, 5, 4, 3], { cell: 0, side: "w" }, { cell: 3, side: "w" })
    const step = stepOn(puzzle, createCanalBoard(puzzle, []), "noLoop")
    expect(step?.variant).toBe("early")
    expect(step?.decisions).toEqual([{ kind: "edge", edge: e(0, 3), to: "off" }])
  })

  it("line parity: the last way across a cut is taken when the crossings so far are the wrong parity", () => {
    const board = createCanalBoard(SNAKE, [])
    for (const edge of [e(0, 3), e(1, 4)]) applyDecision(SNAKE, board, { kind: "edge", edge, to: "off" })
    const step = stepOn(SNAKE, board, "lineParity")
    expect(step?.variant).toBe("odd")
    expect(step?.lines).toEqual([0, 1])
    expect(step?.decisions).toEqual([{ kind: "edge", edge: e(2, 5), to: "on" }])
  })

  it("must reach: a square every route to the field runs through is dug", () => {
    const puzzle = boardOf([0, 1, 4, 3, 6], { cell: 0, side: "w" }, { cell: 6, side: "w" })
    const board = dry(puzzle, createCanalBoard(puzzle, []), 3)
    const step = stepOn(puzzle, board, "mustReach")
    expect(step?.variant).toBe("through")
    expect(step?.decisions).toEqual([{ kind: "cell", cell: 1, to: "dug" }])
  })

  it("must reach: ground the river cannot reach stays dry", () => {
    const board = dry(TOP, createCanalBoard(TOP, []), 3, 7)
    const step = stepOn(TOP, board, "mustReach")
    expect(step?.variant).toBe("unreachable")
    expect(step?.decisions).toEqual([{ kind: "cell", cell: 6, to: "dry" }])
  })

  it("overspend: a square whose digging pushes a line past its count stays dry", () => {
    const step = stepOn(TOP, createCanalBoard(TOP, [e(0, 1), e(1, 2)]), "overspend")
    expect(step?.decisions[0]).toMatchObject({ kind: "cell", to: "dry" })
    expect(step?.params.count).toBeDefined()
  })

  it("never reaches past the cap it is given", () => {
    expect(techniquesFor("continue")).toEqual(["lineDone", "lineFull", "continue"])
    expect(techniquesFor("noLoop")).not.toContain("lineParity")
    expect(techniquesFor("overspend")).toHaveLength(8)
  })

  it("settles a board whose counts leave one channel onto that channel", () => {
    const result = solveCanalByTechniques(TOP)
    expect(result.settled).toBe(true)
    expect(result.board.edges.flatMap((state, edge) => (state === 1 ? [edge] : []))).toEqual([e(0, 1), e(1, 2)])
  })
})

describe("counting channels", () => {
  it("finds both ways to snake a full grid from corner to corner", () => {
    expect(countCanalSolutions(SNAKE)).toBe(2)
  })

  it("finds one once a stretch is dug in", () => {
    expect(countCanalSolutions({ ...SNAKE, given: [e(0, 1)] })).toBe(1)
  })
})
