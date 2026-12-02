import { describe, expect, it } from "vitest"
import { difficulties } from "@/data/difficultyLevels"
import { canalFixture } from "../../../../../scripts/puzzleBoards"
import { pathEdges } from "./canal"
import { CANAL_CONFIG } from "./canalConfig"
import { createCanalState, isCanalSolved, stepCanal } from "./canalState"
import { FIXTURE, FIXTURE_SEEDS } from "./boards.fixture"
import { generateCanal } from "./generateCanal"
import { countCanalSolutions, readCounts, solveCanalByTechniques, techniquesFor } from "./techniques"

describe("canal generation", () => {
  it("is deterministic", () => {
    expect(generateCanal(42, CANAL_CONFIG.junior)).toEqual(generateCanal(42, CANAL_CONFIG.junior))
  })

  it("matches the boards the specs read", () => {
    expect(FIXTURE).toStrictEqual(canalFixture())
  })

  describe.each(difficulties)("at %s", difficulty => {
    const options = CANAL_CONFIG[difficulty]
    const boards = FIXTURE[difficulty]

    it("holds a board per seed", () => {
      expect(boards).toHaveLength(FIXTURE_SEEDS)
    })

    it("settles inside its own technique cap on the channel it was drawn from", () => {
      for (const board of boards) {
        const result = solveCanalByTechniques(board, techniquesFor(board.techniqueCap))
        expect(result.settled).toBe(true)
        const carried = result.board.edges.flatMap((state, edge) => (state === 1 ? [edge] : []))
        expect(carried).toEqual(pathEdges(board.size, board.solution).sort((a, b) => a - b))
      }
    })

    it("has exactly one channel, counted by a search that does not use the ladder's upper rungs", () => {
      for (const board of boards) expect(countCanalSolutions(board)).toBe(1)
    })

    it("reads its counts off its own channel, river and field on the edge", () => {
      for (const board of boards) {
        const { rows, cols } = readCounts(board.size, board.solution)
        expect(board.rows).toEqual(rows)
        expect(board.cols).toEqual(cols)
        expect(board.solution[0]).toBe(board.inlet.cell)
        expect(board.solution[board.solution.length - 1]).toBe(board.outlet.cell)
      }
    })

    it("spends the rung its tier introduces, its quota of times", () => {
      if (!options.requires) return
      const { technique, times } = options.requires
      for (const board of boards) {
        const { steps } = solveCanalByTechniques(board, techniquesFor(board.techniqueCap))
        expect(steps.filter(step => step.technique === technique).length).toBeGreaterThanOrEqual(times)
      }
    })

    it("opens with at least the stretches its tier keeps dug", () => {
      for (const board of boards) expect(board.given.length).toBeGreaterThanOrEqual(options.keepGiven ?? 0)
    })

    it("can be dug to the end by dragging along the answer", () => {
      for (const board of boards) {
        let state = createCanalState()
        for (let at = 1; at < board.solution.length; at++)
          state = stepCanal(state, board, board.solution[at - 1], board.solution[at])
        expect(isCanalSolved(board, state)).toBe(true)
      }
    })
  })
})
