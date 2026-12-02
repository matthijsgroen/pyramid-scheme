import { describe, expect, it } from "vitest"
import { generateTrios, gradeTrios } from "./generateTrios"
import { TRIOS_CONFIG } from "./triosConfig"
import { featureOf, findTrios, overlappingTrios, trioRung } from "./trios"

describe("generateTrios", () => {
  it("is deterministic", () => {
    expect(generateTrios(42, TRIOS_CONFIG.master)).toEqual(generateTrios(42, TRIOS_CONFIG.master))
  })

  describe.each(["expert", "master", "wizard"] as const)("at %s", difficulty => {
    const options = TRIOS_CONFIG[difficulty]
    const boards = Array.from({ length: 40 }, (_, seed) => generateTrios(seed + 1, options))

    it("deals the tier's number of distinct cards", () => {
      for (const board of boards) {
        expect(board.cards).toHaveLength(options.cards)
        expect(new Set(board.cards).size).toBe(options.cards)
      }
    })

    it("carries exactly the trios the deal holds, so every empty row has a trio to find", () => {
      for (const board of boards) expect(board.trios).toEqual(findTrios(board.cards))
    })

    it("holds colour fixed only where the tier leaves it out", () => {
      for (const board of boards) {
        const colours = new Set(board.cards.map(card => featureOf(card, "colour")))
        if (options.features === 3) expect(colours.size).toBe(1)
        else expect(colours.size).toBeGreaterThan(1)
      }
    })

    it("matches the tier's recipe: trio count, all-different share, overlap", () => {
      for (const board of boards) {
        expect(gradeTrios(board, options)).not.toBeNull()
        const allDifferent = board.trios.filter(trio => trioRung(board, trio) === "allDifferent")
        expect(allDifferent.length).toBeGreaterThanOrEqual(options.allDifferent[0])
        expect(allDifferent.length).toBeLessThanOrEqual(options.allDifferent[1])
        const overlapping = overlappingTrios(board.trios)
        expect(overlapping.length).toBeLessThanOrEqual(options.overlapping[1])
        expect(overlapping.filter(trio => trioRung(board, trio) === "allDifferent").length).toBeGreaterThanOrEqual(
          options.allDifferentOverlapping
        )
      }
    })
  })
})
