import { describe, expect, it } from "vitest"
import { countTimetables, solveDurations, type DurationBoard } from "./coupledDurations"
import { countColourings, solveMap, type ColourMap } from "./mapColouring"
import { challengeHolds, countLays, placementsOf, solvePaths, type PathBoard } from "./paths"

describe("map colouring probe", () => {
  // A and B border each other and the painted D; C borders A and B only.
  const squeezed: ColourMap = {
    colours: 3,
    neighbours: [
      [1, 2, 3],
      [0, 2, 3],
      [0, 1],
      [0, 1],
    ],
    givens: [undefined, undefined, undefined, 2],
  }

  it("paints a province whose neighbours already wear every other colour", () => {
    const triangle: ColourMap = {
      colours: 3,
      neighbours: [
        [1, 2],
        [0, 2],
        [0, 1],
      ],
      givens: [0, 1, undefined],
    }
    const solve = solveMap(triangle, "touches")
    expect(solve.solved).toBe(true)
    expect(solve.steps).toEqual([{ rung: "touches", province: 2, colour: 2 }])
  })

  it("strikes the two colours a bordering pair shares out from a province touching both", () => {
    expect(solveMap(squeezed, "touches").steps).toEqual([])
    const steps = solveMap(squeezed, "squeeze").steps
    expect(steps[0]).toEqual({ rung: "squeeze", province: 2, removed: [0, 1] })
    expect(steps[1]).toEqual({ rung: "touches", province: 2, colour: 2 })
  })

  it("counts colourings without the ladder", () => {
    expect(countColourings(squeezed, 10)).toBe(2)
    expect(countColourings({ ...squeezed, givens: [0, undefined, undefined, 2] }, 10)).toBe(1)
    expect(countColourings({ ...squeezed, givens: [2, undefined, undefined, 2] }, 10)).toBe(0)
  })
})

describe("coupled durations probe", () => {
  // Lisa leaves home at 08:45 and walks 30 to the cottage; Ahmed walks 45 from the shop to it; together they
  // wait 15 and talk 45.
  const meeting: DurationBoard = {
    given: [8 * 60 + 45, undefined, undefined, undefined, undefined],
    legs: [
      { from: 0, to: 2, traveller: 0, minutes: 30 },
      { from: 1, to: 2, traveller: 1, minutes: 45 },
      { from: 2, to: 3, traveller: -1, minutes: 15 },
      { from: 3, to: 4, traveller: -1, minutes: 45 },
    ],
    totals: [],
  }

  it("hands a time from one traveller's road to the other's at the meeting", () => {
    const solve = solveDurations(meeting)
    expect(solve.solved).toBe(true)
    expect(solve.state.time).toEqual([525, 510, 555, 570, 615])
    expect(solve.steps.map(step => step.rung)).toEqual(["forward", "forward", "forward", "meet"])
  })

  it("cannot carry a time across the meeting below the meet rung", () => {
    expect(solveDurations(meeting, "gap").solved).toBe(false)
  })

  it("keeps the one length of a two-length leg that does not break the board", () => {
    const split: DurationBoard = {
      given: [8 * 60, undefined, 9 * 60 + 5],
      legs: [
        { from: 0, to: 1, traveller: 0, either: [30, 45] },
        { from: 1, to: 2, traveller: 0, either: [15, 20] },
      ],
      totals: [],
    }
    const solve = solveDurations(split)
    expect(solve.solved).toBe(true)
    expect(solve.steps[0]).toMatchObject({ rung: "split", leg: 0, minutes: 45 })
    expect(solve.state.time[1]).toBe(8 * 60 + 45)
    expect(countTimetables(split)).toBe(1)
  })

  it("reads a missing leg off a printed span", () => {
    const total: DurationBoard = {
      given: [9 * 60, undefined, undefined],
      legs: [
        { from: 0, to: 1, traveller: 0, minutes: 40 },
        { from: 1, to: 2, traveller: 0 },
      ],
      totals: [{ traveller: 0, from: 0, to: 2, minutes: 95 }],
    }
    const solve = solveDurations(total)
    expect(solve.solved).toBe(true)
    expect(solve.state.time).toEqual([540, 580, 635])
    expect(solve.steps.some(step => step.rung === "total")).toBe(true)
  })

  it("counts a board with a free time as more than one timetable", () => {
    expect(countTimetables({ ...meeting, given: meeting.given.map(() => undefined) })).toBe(2)
    expect(countTimetables(meeting)).toBe(1)
  })
})

describe("paths probe", () => {
  // Two cells side by side; a figure at the far west and the far east must share one network.
  const corridor = (ends: PathBoard["ends"]): PathBoard => ({
    width: 2,
    height: 1,
    live: [true, true],
    fixed: [undefined, undefined],
    hand: ["straight", "straight"],
    figures: [3, 5],
    roads: [],
    groups: [[3, 5]],
    apart: [],
    ends,
  })

  it("lays each tile only as its distinct turns", () => {
    expect(["straight", "bend", "tee", "bridge", "hairpins"].map(kind => placementsOf(kind as never).length)).toEqual([
      2, 4, 4, 1, 2,
    ])
  })

  it("settles a closed courtyard by fitting sides alone", () => {
    const solve = solvePaths(corridor("closed"))
    expect(solve.solved).toBe(true)
    expect(new Set(solve.steps.map(step => step.rung))).toEqual(new Set(["fit"]))
  })

  it("needs the connect rung once paths may end anywhere", () => {
    const solve = solvePaths(corridor("open"))
    expect(solve.solved).toBe(true)
    expect(solve.steps.map(step => step.rung)).toContain("connect")
    expect(solve.steps.map(step => step.rung)).not.toContain("fit")
    expect(countLays(corridor("open"), 10)).toBe(1)
  })

  it("refuses a lay that joins two groups kept apart", () => {
    const board: PathBoard = { ...corridor("open"), groups: [[3], [5]], apart: [[0, 1]] }
    const across = placementsOf("straight").find(placement => placement.strands[0].includes(1))!
    const upright = placementsOf("straight").find(placement => placement.strands[0].includes(0))!
    expect(challengeHolds(board, [across, across])).toBe(false)
    expect(challengeHolds(board, [across, upright])).toBe(true)
  })
})
