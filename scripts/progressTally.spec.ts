import { describe, expect, it } from "vitest"
import { difficulties } from "../src/data/difficultyLevels"
import { tally, type LockFact } from "./progressTally"

const lock = (tier: LockFact["tier"], name: string, steps: number | null, sound = true, mechanisms: string[] = []) => ({
  tier,
  name,
  steps,
  sound,
  mechanisms,
})
const tierOf = (progress: ReturnType<typeof tally>, tier: string) => progress.tiers.find(t => t.tier === tier)!
const never = () => false

describe("tally", () => {
  it("a family is introduced at the first tier it has rooms", () => {
    const progress = tally(
      [
        { familyId: "alpha", difficulty: "junior", rooms: 3 },
        { familyId: "alpha", difficulty: "expert", rooms: 2 },
        { familyId: "beta", difficulty: "expert", rooms: 0 },
        { familyId: "beta", difficulty: "master", rooms: 1 },
      ],
      [],
      never
    )
    expect(tierOf(progress, "junior").familiesIntroduced).toEqual(["alpha"])
    expect(tierOf(progress, "expert").familiesIntroduced).toEqual([])
    expect(tierOf(progress, "master").familiesIntroduced).toEqual(["beta"])
    expect(tierOf(progress, "expert").puzzles).toBe(2)
  })

  it("blocked locks count apart and stay out of steps", () => {
    const expert = tierOf(
      tally(
        [],
        [
          lock("expert", "a", 4),
          lock("expert", "b", 6),
          lock("expert", "c", 5, false),
          lock("expert", "x-blocked", 1, false),
        ],
        never
      ),
      "expert"
    )
    expect(expert.steps).toEqual({ min: 4, median: 5, max: 6 })
    expect(expert).toMatchObject({ failing: 1, blocked: 1, locks: 3 })
  })

  it("a mechanic is new only in the first tier that uses it", () => {
    const progress = tally(
      [],
      [lock("junior", "a", 1, true, ["lever"]), lock("expert", "b", 2, true, ["lever", "torch"])],
      never
    )
    expect(tierOf(progress, "junior").newMechanics).toEqual(["lever"])
    expect(tierOf(progress, "expert").newMechanics).toEqual(["torch"])
  })

  it("an empty tier has null steps and no NaN", () => {
    expect(tierOf(tally([], [], never), "wizard")).toMatchObject({ steps: null, locks: 0, puzzles: 0 })
  })

  it("tiers come in difficulty order with targets", () => {
    const progress = tally([], [], tier => tier === "starter")
    expect(progress.tiers.map(t => t.tier)).toEqual([...difficulties])
    expect(tierOf(progress, "expert").debutTarget).toBe(8)
    expect(tierOf(progress, "starter")).toMatchObject({ debutTarget: null, released: true })
  })
})
