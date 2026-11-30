import { describe, expect, it } from "vitest"
import { isPyramidsSolved, pyramidsConflicts, readEdge } from "./pyramidsStatus"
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

  it("reads a full line: matched when it shows the number, broken when it does not", () => {
    const empty = [undefined, undefined, undefined]
    expect([...pyramidsConflicts(puzzle, [[1, 2, 3], empty, empty]).matched]).toEqual(["left,0"])
    const wrong = pyramidsConflicts(puzzle, [[3, 1, 2], empty, empty])
    expect([...wrong.clues]).toEqual(["left,0"])
    expect(wrong.matched.size).toBe(0)
  })
})

describe("readEdge", () => {
  it("is matched once the tallest is in sight and the count agrees, whatever stands behind it", () => {
    expect(readEdge([2, 4, undefined, undefined], 2, 4)).toBe("matched")
  })

  it("is broken once the tallest is in sight and the count disagrees", () => {
    expect(readEdge([4, undefined, undefined, undefined], 2, 4)).toBe("broken")
  })

  it("is broken before the tallest when the run from the edge already shows more than the number", () => {
    expect(readEdge([1, 2, 3, undefined], 2, 4)).toBe("broken")
  })

  it("stays open while the run from the edge has a gap before the tallest", () => {
    expect(readEdge([1, undefined, 4, undefined], 2, 4)).toBe("open")
    expect(readEdge([1, 2, undefined, 4], 2, 4)).toBe("open")
  })

  it("stays open while the run is short of the tallest and has not overshot", () => {
    expect(readEdge([1, 3, undefined, undefined], 3, 4)).toBe("open")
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
