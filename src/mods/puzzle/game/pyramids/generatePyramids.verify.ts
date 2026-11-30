import { describe, expect, it } from "vitest"
import { generatePyramids } from "./generatePyramids"
import { PYRAMIDS_CONFIG } from "./pyramidsConfig"
import { SIDES, countPyramidsSolutions, readClues, solvePyramidsByTechniques, techniquesFor } from "./techniques"
import { isPyramidsSolved } from "./pyramidsStatus"

describe("generatePyramids", () => {
  it("is deterministic", () => {
    expect(generatePyramids(4, 42)).toEqual(generatePyramids(4, 42))
  })

  describe.each(["expert", "master", "wizard"] as const)("at %s", difficulty => {
    const { size, ...options } = PYRAMIDS_CONFIG[difficulty]
    const boards = Array.from({ length: 6 }, (_, seed) => generatePyramids(size, seed + 1, options))

    it("settles inside its own technique cap on the answer it was built from", () => {
      for (const board of boards) {
        const result = solvePyramidsByTechniques(board, techniquesFor(board.techniqueCap))
        expect(result.settled).toBe(true)
        expect(result.values).toEqual(board.solution)
      }
    })

    it("has exactly one answer", () => {
      for (const board of boards) expect(countPyramidsSolutions(board)).toBe(1)
    })

    it("its answer is accepted as solved, and every edge number agrees with it", () => {
      for (const board of boards) {
        expect(isPyramidsSolved(board, board.solution)).toBe(true)
        const read = readClues(board.solution)
        for (const side of SIDES)
          board.clues[side].forEach((clue, index) => {
            if (clue !== undefined) expect(clue).toBe(read[side][index])
          })
      }
    })

    it("reaches a rung its tier insists upon", () => {
      if (!options.requires?.length) return
      for (const board of boards) {
        const { deepest } = solvePyramidsByTechniques(board, techniquesFor(board.techniqueCap))
        expect(options.requires).toContain(deepest)
      }
    })

    it("takes no more case splits than its tier allows", () => {
      if (options.maxCaseSplits === undefined) return
      for (const board of boards) {
        const { steps } = solvePyramidsByTechniques(board, techniquesFor(board.techniqueCap))
        expect(steps.filter(step => step.technique === "caseSplit").length).toBeLessThanOrEqual(options.maxCaseSplits)
      }
    })

    it("keeps an edge to read and gives no more than a line of heights", () => {
      for (const board of boards) {
        expect(SIDES.some(side => board.clues[side].some(clue => clue !== undefined))).toBe(true)
        expect(board.givens.flat().filter(value => value !== undefined).length).toBeLessThanOrEqual(size)
      }
    })
  })
})
