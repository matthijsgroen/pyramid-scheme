// @vitest-environment jsdom
import { renderHook } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import type { StoredJourneyStateV3 } from "@/app/state/useJourneys"
import type { Direction, FloorGrid } from "@/game/siteTypes"
import { useStandingTwinsBackfill } from "./useStandingTwinsBackfill"

const corridor = (dirs: Direction[]) => ({
  type: "corridor" as const,
  dirs: new Set<Direction>(dirs),
  state: "fogged" as const,
  sectionAddress: "main",
  ordinal: "0|1",
})
const twins: FloorGrid = {
  cells: [[corridor(["e"]), { type: "empty" }, corridor(["w"])]],
  rows: 1,
  cols: 3,
  entrancePos: [0, 0],
  exitPos: [0, 2],
  siteId: "hand-built",
  staircases: {},
}

const save = (journeyId: string, standingKey: string | null): StoredJourneyStateV3 => ({
  journeyId,
  levelNr: 1,
  completionCount: 0,
  active: true,
  positionKey: "main#0/p0",
  standingKey,
  interiorLevelNr: 1,
})

const fakeJourneys = (outstanding: StoredJourneyStateV3[]) => ({
  journeysNeedingStandingTwins: vi.fn(() => outstanding),
  setStandingTwins: vi.fn(),
})

describe("useStandingTwinsBackfill", () => {
  it("stamps every outstanding save, and forgets the standing cell only of one standing on a twin", () => {
    const journeys = fakeJourneys([save("made_up", "main#0/~0|1"), save("other", null)])

    renderHook(() => useStandingTwinsBackfill(journeys, () => () => twins))

    expect(journeys.setStandingTwins.mock.calls).toEqual([
      ["made_up", { current: true, levels: [] }],
      ["other", { current: false, levels: [] }],
    ])
  })

  it("runs once, however often the app re-renders", () => {
    const journeys = fakeJourneys([save("made_up", "main#0/~0|1")])
    const assembleFor = () => () => twins

    const { rerender } = renderHook(() => useStandingTwinsBackfill(journeys, assembleFor))
    rerender()

    expect(journeys.setStandingTwins).toHaveBeenCalledTimes(1)
  })
})
