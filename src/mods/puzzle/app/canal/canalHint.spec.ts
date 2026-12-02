import { describe, expect, it } from "vitest"
import { difficulties } from "@/data/difficultyLevels"
import { mulberry32 } from "@/game/random"
import { edgeBetween, edgeCells, pathEdges } from "@/mods/puzzle/game/canal/canal"
import { FIXTURE } from "@/mods/puzzle/game/canal/boards.fixture"
import {
  createCanalState,
  isCanalSolved,
  stepCanal,
  toggleDry,
  type CanalState,
} from "@/mods/puzzle/game/canal/canalState"
import type { CanalPuzzle } from "@/mods/puzzle/game/canal/generateCanal"
import { buildCanalHint } from "./canalHint"

// 3×3: along the top row from the river, then down the right side to the field.
const PUZZLE: CanalPuzzle = {
  size: 3,
  inlet: { cell: 0, side: "w" },
  outlet: { cell: 8, side: "e" },
  rows: [3, 1, 1],
  cols: [1, 1, 3],
  given: [],
  solution: [0, 1, 2, 5, 8],
  techniqueCap: "continue",
}

const dig = (puzzle: CanalPuzzle, cells: number[], state: CanalState = createCanalState()) =>
  cells.slice(1).reduce((next, cell, index) => stepCanal(next, puzzle, cells[index], cell), state)

describe("the canal hint", () => {
  it("reports a stretch the answer has no part of before anything else, and asks for nothing", () => {
    const hint = buildCanalHint(PUZZLE, dig(PUZZLE, [0, 3]))
    expect(hint?.key).toBe("mistake.stretch")
    expect(hint?.move).toBeUndefined()
    expect([...hint!.hatched]).toEqual([edgeBetween(3, 0, 3)])
  })

  it("reports a square marked dry that the channel runs through, and asks for nothing", () => {
    const hint = buildCanalHint(PUZZLE, toggleDry(createCanalState(), PUZZLE, 1))
    expect(hint?.key).toBe("mistake.dry")
    expect(hint?.move).toBeUndefined()
    expect([...hint!.hatchedCells]).toEqual([1])
  })

  it("asks for the squares a finished row leaves dry, on their own", () => {
    // The bottom row holds the field's square, its only one: the rest of it is dry.
    const hint = buildCanalHint(PUZZLE, createCanalState())
    expect(hint?.key).toBe("lineDone.row")
    expect(hint?.move).toEqual({ kind: "dry", count: 2 })
    expect([...hint!.hatchedCells].sort()).toEqual([6, 7])
    expect([...hint!.lines]).toEqual([2])
  })

  it("gives the reason a dig stands on rather than the dig alone", () => {
    // With the dry squares marked, the river's square has one way left — because the top row owes its squares.
    const marked = [3, 4, 6, 7].reduce((state, cell) => toggleDry(state, PUZZLE, cell), createCanalState())
    const hint = buildCanalHint(PUZZLE, marked)
    expect(hint?.move).toEqual({ kind: "dig", count: 1 })
    expect([...hint!.hatched]).toEqual([edgeBetween(3, 0, 1)])
    expect(hint?.key).toBe("lineFull.row")
  })

  it("has nothing to say about a finished board", () => {
    expect(buildCanalHint(PUZZLE, dig(PUZZLE, PUZZLE.solution))).toBeUndefined()
  })

  it.each(difficulties)("only ever hatches stretches of the answer on a %s board", difficulty => {
    for (const [index, board] of FIXTURE[difficulty].slice(0, 4).entries()) {
      const answer = pathEdges(board.size, board.solution)
      const random = mulberry32(index + 101)
      for (let trial = 0; trial < 6; trial++) {
        // A run of the answer dug from the river, as far as the player got, short of the field.
        const reached = Math.floor(random() * (board.solution.length - 1))
        const state = dig(board, board.solution.slice(0, reached + 1))
        // A given last stretch into the field finishes the channel a square early, and a finished board says nothing.
        if (isCanalSolved(board, state)) continue
        const hint = buildCanalHint(board, state)
        expect(hint, `${difficulty} #${index} after ${reached}`).toBeDefined()
        for (const edge of hint!.hatched) expect(answer).toContain(edge)
        for (const edge of hint!.hatched) expect(state.dug).not.toContain(edge)
      }
    }
  })

  it.each(difficulties)(
    "leads a %s board from empty to finished, one move the player can make at a time",
    difficulty => {
      for (const board of FIXTURE[difficulty].slice(0, 4)) {
        let state = createCanalState()
        for (let guard = 0; guard < 400 && !isCanalSolved(board, state); guard++) {
          const hint = buildCanalHint(board, state)
          expect(hint?.move, `${difficulty}: a hint with a move`).toBeDefined()
          const before = state
          for (const edge of hint!.hatched) {
            const [a, b] = edgeCells(board.size, edge)
            const dug = stepCanal(state, board, a, b)
            state = dug !== state ? dug : stepCanal(state, board, b, a)
          }
          for (const cell of hint!.hatchedCells) state = toggleDry(state, board, cell)
          expect(state, `${difficulty}: the hinted move lands`).not.toBe(before)
        }
        expect(isCanalSolved(board, state)).toBe(true)
      }
    }
  )
})
