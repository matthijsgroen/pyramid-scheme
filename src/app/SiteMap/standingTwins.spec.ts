import { describe, expect, it } from "vitest"
import type { Direction, FloorGrid } from "@/game/siteTypes"
import { standingTwinsOf } from "./standingTwins"

const corridor = (ordinal: string, dirs: Direction[]) => ({
  type: "corridor" as const,
  dirs: new Set<Direction>(dirs),
  state: "fogged" as const,
  sectionAddress: "lock:west",
  ordinal,
})

// Two corridors of one section carrying the same ordinal (`~0|1`), and one corridor of its own (`~2|3`).
const floor: FloorGrid = {
  cells: [[corridor("0|1", ["e"]), { type: "empty" }, corridor("0|1", ["w"]), { type: "empty" }, corridor("2|3", [])]],
  rows: 1,
  cols: 5,
  entrancePos: [0, 0],
  exitPos: [0, 4],
  siteId: "hand-built",
  staircases: {},
}
const assembleFor = (levelNr: number) => (levelNr === 2 ? floor : null)

describe("standingTwinsOf", () => {
  it("names the cell a save stands on when that name now has a twin", () => {
    expect(standingTwinsOf({ levelNr: 2, standingKey: "lock:west#0/~0|1" }, assembleFor)).toEqual({
      current: true,
      levels: [],
    })
  })

  it("leaves a corridor with a name of its own, and a place, standing", () => {
    expect(standingTwinsOf({ levelNr: 2, standingKey: "lock:west#0/~2|3" }, assembleFor).current).toBe(false)
    expect(standingTwinsOf({ levelNr: 2, standingKey: "lock:west#0/p0" }, assembleFor).current).toBe(false)
  })

  it("names each remembered pyramid whose standing cell now has a twin", () => {
    const stored = {
      levelNr: 1,
      standingKey: null,
      pyramidPositions: {
        2: { positionKey: "lock:west#0/p0", standingKey: "lock:west#0/~0|1" },
        3: { positionKey: null, standingKey: "lock:west#0/~0|1" },
      },
    }
    expect(standingTwinsOf(stored, assembleFor)).toEqual({ current: false, levels: [2] })
  })
})
