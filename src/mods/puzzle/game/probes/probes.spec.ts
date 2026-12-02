import { describe, expect, it } from "vitest"
import { countTimetables, rungsUsed, solveDurations, type DurationBoard } from "./coupledDurations"
import { countColourings, solveMap, type ColourMap } from "./mapColouring"
import {
  TILES,
  challengeHolds,
  countLays,
  placementsOf,
  solvePaths,
  statements,
  type PathBoard,
  type Placement,
  type TileKind,
} from "./paths"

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

  // Three provinces that touch nothing: only a second clue can tie them down.
  const islands = (clue: Partial<ColourMap>): ColourMap => ({
    colours: 3,
    neighbours: [[], [], []],
    givens: [1, undefined, undefined],
    ...clue,
  })

  it("copies a painted colour across a same-colour pair", () => {
    const solve = solveMap(islands({ same: [[0, 2]] }), "same")
    expect(solve.steps).toEqual([{ rung: "same", province: 2, colour: 1 }])
    expect(countColourings(islands({ same: [[0, 2]] }), 10)).toBe(3)
  })

  it("paints every open province when a colour's count needs them all", () => {
    const solve = solveMap(islands({ counts: [undefined, 3, undefined] }), "count")
    expect(solve.solved).toBe(true)
    expect(solve.steps.map(step => step.rung)).toEqual(["count", "count"])
    expect(countColourings(islands({ counts: [undefined, 3, undefined] }), 10)).toBe(1)
  })

  it("reads a different-colour pair as a shared border", () => {
    const two = { ...islands({ differ: [[0, 1]] }), colours: 2 }
    expect(solveMap(two, "touches").steps[0]).toEqual({ rung: "touches", province: 1, colour: 0 })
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

  it("counts 08:45 + 30 = 09:15 as a boundary step, which no cap below boundary may take", () => {
    expect(rungsUsed(solveDurations(meeting).steps)).toContain("boundary")
    expect(solveDurations(meeting, "total").solved).toBe(false)
    const withinTheHour: DurationBoard = {
      ...meeting,
      given: [9 * 60, undefined, undefined, undefined, undefined],
      legs: [
        { from: 0, to: 2, traveller: 0, minutes: 30 },
        { from: 1, to: 2, traveller: 1, minutes: 15 },
        { from: 2, to: 3, traveller: -1, minutes: 15 },
        { from: 3, to: 4, traveller: -1, minutes: 10 },
      ],
    }
    expect(solveDurations(withinTheHour, "total").solved).toBe(true)
    expect(rungsUsed(solveDurations(withinTheHour).steps)).not.toContain("boundary")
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
  // Two cells side by side. Sides are numbered clockwise from the top, so the west figure stands at 0 * 4 + 3, the
  // east one at 1 * 4 + 1, and a figure on the first cell's north side at 0.
  const corridor = (hand: TileKind[], figures: number[], groups: number[][], apart: [number, number][] = []) => ({
    width: 2,
    height: 1,
    live: [true, true],
    fixed: [undefined, undefined],
    hand,
    figures,
    roads: [],
    groups,
    apart,
  })
  const joins = (sides: number[]) => (placement: Placement) =>
    placement.strands.some(strand => sides.every(side => strand.includes(side)))

  it("lays each tile only as its distinct turns", () => {
    expect((["crossroads", "bridge", "hairpins"] as const).map(kind => placementsOf(kind).length)).toEqual([1, 1, 2])
  })

  it("joins every side of every tile to another side, so no path ends inside the courtyard", () => {
    for (const kind of Object.keys(TILES) as TileKind[])
      for (const placement of placementsOf(kind)) {
        expect(placement.strands.flat().sort()).toEqual([0, 1, 2, 3])
        expect(placement.strands.every(strand => strand.length > 1)).toBe(true)
      }
  })

  it("settles the lay through the connect rung when only the group decides it", () => {
    // West to the east cell's north: only a crossroads crosses the first cell, then a hairpin turns north.
    const board = corridor(["crossroads", "hairpins"], [3, 4], [[3, 4]])
    const solve = solvePaths(board)
    expect(solve.solved).toBe(true)
    expect(solve.steps.map(step => step.rung)).toContain("connect")
    expect(solve.lay![1]).toEqual(placementsOf("hairpins").find(joins([0, 3])))
    expect(countLays(board, 10)).toBe(1)
    expect(countLays({ ...board, groups: [] }, 10)).toBe(4)
  })

  it("keeps a group apart by striking the tile that would join it", () => {
    // West and east share one network; the north figure is never joined to it, so the bridge goes first.
    const board: PathBoard = corridor(["crossroads", "bridge"], [3, 5, 0], [[3, 5], [0]], [[0, 1]])
    const solve = solvePaths(board)
    expect(solve.solved).toBe(true)
    expect(solve.steps.map(step => step.rung)).toContain("apart")
    expect(solve.lay![0]?.kind).toBe("bridge")
    expect(countLays(board, 10)).toBe(1)
    expect(countLays({ ...board, groups: [], apart: [] }, 10)).toBe(2)
    expect(statements(board)).toBe(2)
  })

  it("refuses a lay that joins two groups kept apart", () => {
    const board: PathBoard = corridor(["crossroads", "bridge"], [3, 5, 0], [[3, 5], [0]], [[0, 1]])
    const [crossroads] = placementsOf("crossroads")
    const [bridge] = placementsOf("bridge")
    expect(challengeHolds(board, [crossroads, bridge])).toBe(false)
    expect(challengeHolds(board, [bridge, crossroads])).toBe(true)
  })
})
