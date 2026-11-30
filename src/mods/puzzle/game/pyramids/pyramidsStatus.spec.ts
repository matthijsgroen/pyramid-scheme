import { describe, expect, it } from "vitest"
import { isPyramidsSolved, pyramidsConflicts } from "./pyramidsStatus"
import type { PyramidsPuzzleData } from "./techniques"

const puzzle: PyramidsPuzzleData = {
  size: 3,
  givens: [
    [undefined, undefined, undefined],
    [undefined, undefined, undefined],
    [undefined, undefined, undefined],
  ],
  clues: {
    top: [undefined, undefined, undefined],
    bottom: [undefined, undefined, undefined],
    left: [3, undefined, undefined],
    right: [undefined, undefined, undefined],
  },
}

describe("pyramidsConflicts", () => {
  it("marks a height repeated in a row", () => {
    const { cells } = pyramidsConflicts(puzzle, [
      [1, 1, undefined],
      [undefined, undefined, undefined],
      [undefined, undefined, undefined],
    ])
    expect([...cells].sort()).toEqual(["0,0", "0,1"])
  })

  it("says nothing about an edge number until its line is full", () => {
    const partial = pyramidsConflicts(puzzle, [
      [3, 1, undefined],
      [undefined, undefined, undefined],
      [undefined, undefined, undefined],
    ])
    expect(partial.clues.size).toBe(0)
    expect(partial.matched.size).toBe(0)
    const full = pyramidsConflicts(puzzle, [
      [3, 1, 2],
      [undefined, undefined, undefined],
      [undefined, undefined, undefined],
    ])
    expect([...full.clues]).toEqual(["left,0"])
    expect(full.matched.size).toBe(0)
  })

  it("reports an edge number matched once its full line shows that count", () => {
    const { clues, matched } = pyramidsConflicts(puzzle, [
      [1, 2, 3],
      [undefined, undefined, undefined],
      [undefined, undefined, undefined],
    ])
    expect([...matched]).toEqual(["left,0"])
    expect(clues.size).toBe(0)
  })
})

describe("isPyramidsSolved", () => {
  it("accepts a full Latin square that every edge number agrees with", () => {
    const solved = [
      [1, 2, 3],
      [2, 3, 1],
      [3, 1, 2],
    ]
    expect(isPyramidsSolved(puzzle, solved)).toBe(true)
    expect(
      isPyramidsSolved(puzzle, [
        [2, 1, 3],
        [1, 3, 2],
        [3, 2, 1],
      ])
    ).toBe(false)
  })
})
