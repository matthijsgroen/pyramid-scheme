import { describe, expect, it } from "vitest"
import { difficulties } from "@/data/difficultyLevels"
import { mulberry32 } from "@/game/random"
import { edgeBetween, pathEdges } from "@/mods/puzzle/game/canal/canal"
import { FIXTURE } from "@/mods/puzzle/game/canal/boards.fixture"
import { createCanalState, stepCanal, type CanalState } from "@/mods/puzzle/game/canal/canalState"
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
    expect(hint?.key).toBe("mistake")
    expect(hint?.dig).toBeUndefined()
    expect([...hint!.hatched]).toEqual([edgeBetween(3, 0, 3)])
  })

  it("gives the reason the dig stands on rather than the dig alone", () => {
    // Nothing is dug: the first stretch the ladder digs follows from rows and columns, not from an end alone.
    const hint = buildCanalHint(PUZZLE, createCanalState())
    expect(hint?.dig).toBeGreaterThan(0)
    expect(hint?.key).toMatch(/^line(Full|Done)\.(row|col)$/)
    expect(hint?.lines.size).toBe(1)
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
        const hint = buildCanalHint(board, state)
        expect(hint, `${difficulty} #${index} after ${reached}`).toBeDefined()
        for (const edge of hint!.hatched) expect(answer).toContain(edge)
        for (const edge of hint!.hatched) expect(state.dug).not.toContain(edge)
      }
    }
  })
})
