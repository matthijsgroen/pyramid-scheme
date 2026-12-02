import { describe, expect, it } from "vitest"
import { edgeBetween, edgeCells, edgeCount, type CanalPuzzleData } from "./canal"
import {
  canUndoCanal,
  channelFromInlet,
  createCanalState,
  isCanalSolved,
  lineStatuses,
  stepCanal,
  toggleDry,
  undoCanal,
  type CanalState,
} from "./canalState"

// 3×3, the river in at the top-left from the west and the field out at the bottom-right to the east. The
// counts are a snake along the rows: 0 1 2 / 5 4 3 / 6 7 8.
const SNAKE: CanalPuzzleData = {
  size: 3,
  inlet: { cell: 0, side: "w" },
  outlet: { cell: 8, side: "e" },
  rows: [3, 3, 3],
  cols: [3, 3, 3],
  given: [],
}

const dig = (puzzle: CanalPuzzleData, cells: number[], state: CanalState = createCanalState()) =>
  cells.slice(1).reduce((next, cell, index) => stepCanal(next, puzzle, cells[index], cell), state)

describe("the grid", () => {
  it("names every edge once, and finds it again from either cell", () => {
    for (const size of [3, 5, 8])
      for (let edge = 0; edge < edgeCount(size); edge++) {
        const [a, b] = edgeCells(size, edge)
        expect(edgeBetween(size, a, b)).toBe(edge)
        expect(edgeBetween(size, b, a)).toBe(edge)
      }
  })

  it("joins no two cells that do not touch", () => {
    expect(edgeBetween(3, 2, 3)).toBeUndefined()
    expect(edgeBetween(3, 0, 4)).toBeUndefined()
  })
})

describe("digging", () => {
  it("runs on from the river, square by square", () => {
    const state = dig(SNAKE, [0, 1, 2])
    expect(state.dug).toEqual([edgeBetween(3, 0, 1), edgeBetween(3, 1, 2)])
    expect(channelFromInlet(SNAKE, state)).toEqual([0, 1, 2])
  })

  it("takes a stretch back out when dragged back over it", () => {
    const state = dig(SNAKE, [0, 1, 2, 1])
    expect(channelFromInlet(SNAKE, state)).toEqual([0, 1])
  })

  it("digs a stretch anywhere, so a stretch settled away from the channel can be put down", () => {
    expect(dig(SNAKE, [4, 5]).dug).toEqual([edgeBetween(3, 4, 5)])
  })

  it("keeps the channel out of a square marked dry", () => {
    const marked = toggleDry(createCanalState(), SNAKE, 1)
    expect(stepCanal(marked, SNAKE, 0, 1)).toBe(marked)
    expect(stepCanal(marked, SNAKE, 1, 2)).toBe(marked)
  })

  it("marks a square dry and takes the mark off again", () => {
    const marked = toggleDry(createCanalState(), SNAKE, 4)
    expect(marked.dry).toEqual([4])
    expect(toggleDry(marked, SNAKE, 4).dry).toEqual([])
  })

  it("will not mark a square the channel runs through", () => {
    const state = dig(SNAKE, [0, 1])
    expect(toggleDry(state, SNAKE, 1)).toBe(state)
  })

  it("takes a dry mark back on undo", () => {
    expect(undoCanal(toggleDry(dig(SNAKE, [0, 1]), SNAKE, 4))).toMatchObject({ dug: [edgeBetween(3, 0, 1)], dry: [] })
  })

  it("refuses a third way into one square", () => {
    const state = dig(SNAKE, [0, 1, 2])
    expect(stepCanal(state, SNAKE, 1, 4)).toBe(state)
  })

  it("refuses to close a ring", () => {
    const state = dig(SNAKE, [0, 1, 4, 3])
    expect(stepCanal(state, SNAKE, 3, 0)).toBe(state)
  })

  it("leaves a given stretch in place", () => {
    const puzzle = { ...SNAKE, given: [edgeBetween(3, 0, 1)!] }
    const state = createCanalState()
    expect(stepCanal(state, puzzle, 1, 0)).toBe(state)
  })

  it("digs from a given stretch's end like from its own", () => {
    const puzzle = { ...SNAKE, given: [edgeBetween(3, 4, 5)!] }
    expect(dig(puzzle, [5, 2]).dug).toEqual([edgeBetween(3, 2, 5)])
  })

  it("steps back one dig at a time", () => {
    const state = dig(SNAKE, [0, 1, 2])
    expect(canUndoCanal(state)).toBe(true)
    expect(undoCanal(state).dug).toEqual([edgeBetween(3, 0, 1)])
    expect(canUndoCanal(createCanalState())).toBe(false)
  })
})

describe("the counts", () => {
  it("read open, met and over per line", () => {
    const puzzle = { ...SNAKE, rows: [2, 3, 3] }
    // Row 0 holds three cells against its 2; row 2 holds the field's cell, short of 3.
    const statuses = lineStatuses(puzzle, dig(puzzle, [0, 1, 2]))
    expect(statuses.slice(0, 3)).toEqual(["over", "open", "open"])
  })
})

describe("a finished board", () => {
  it("is one channel from the river to the field matching every count", () => {
    expect(isCanalSolved(SNAKE, dig(SNAKE, [0, 1, 2, 5, 4, 3, 6, 7, 8]))).toBe(true)
  })

  it("is not a channel that reaches the field with a count unmet", () => {
    const puzzle = { ...SNAKE, inlet: { cell: 2, side: "e" as const }, rows: [1, 1, 1], cols: [0, 0, 3] }
    expect(isCanalSolved(puzzle, dig(puzzle, [2, 5, 8]))).toBe(true)
    expect(isCanalSolved({ ...puzzle, rows: [1, 1, 2] }, dig(puzzle, [2, 5, 8]))).toBe(false)
  })

  it("is not a channel with a second piece lying beside it", () => {
    const puzzle = { ...SNAKE, inlet: { cell: 2, side: "e" as const }, given: [edgeBetween(3, 0, 3)!] }
    expect(isCanalSolved(puzzle, dig(puzzle, [2, 5, 8]))).toBe(false)
  })
})
