import { difficulties, type Difficulty } from "../src/data/difficultyLevels"
import type { ConfigDemand } from "../src/game/seeds/enumerateConfigs"

export type LockFact = { tier: Difficulty; name: string; mechanisms: string[]; steps: number | null; sound: boolean }

export type TierStats = {
  tier: Difficulty
  released: boolean
  puzzles: number
  familiesIntroduced: string[]
  debutTarget: number | null
  newMechanics: string[]
  locks: number
  steps: { min: number; median: number; max: number } | null
  failing: number
  blocked: number
}

export type Progress = { tiers: TierStats[] }

/** New puzzle families each tier should introduce, from docs/game-design/PUZZLE_FAMILIES.md §7.1 "Debut cadence". */
export const DEBUT_TARGETS: Partial<Record<Difficulty, number>> = { expert: 8, master: 4, wizard: 2 }

const isBlocked = (lock: LockFact) => lock.name.endsWith("-blocked")

/** Puzzles count under the difficulty their room generates at; a family debuts at the first tier with rooms. */
export const tally = (
  demands: readonly Pick<ConfigDemand, "familyId" | "difficulty" | "rooms">[],
  locks: readonly LockFact[],
  isReleased: (difficulty: Difficulty) => boolean
): Progress => {
  const debut = new Map<string, Difficulty>()
  const seenMechanics = new Set<string>()
  for (const tier of difficulties)
    for (const d of demands)
      if (d.difficulty === tier && d.rooms > 0 && !debut.has(d.familyId)) debut.set(d.familyId, tier)

  return {
    tiers: difficulties.map(tier => {
      const tierLocks = locks.filter(lock => lock.tier === tier)
      const counted = tierLocks.filter(lock => !isBlocked(lock))
      const newMechanics = [...new Set(counted.flatMap(lock => lock.mechanisms))].filter(m => !seenMechanics.has(m))
      newMechanics.forEach(m => seenMechanics.add(m))
      const steps = counted.flatMap(lock => (lock.steps == null ? [] : [lock.steps])).sort((a, b) => a - b)
      return {
        tier,
        released: isReleased(tier),
        puzzles: demands.filter(d => d.difficulty === tier).reduce((sum, d) => sum + d.rooms, 0),
        familiesIntroduced: [...debut]
          .filter(([, at]) => at === tier)
          .map(([family]) => family)
          .sort(),
        debutTarget: DEBUT_TARGETS[tier] ?? null,
        newMechanics,
        locks: counted.length,
        steps: steps.length
          ? { min: steps[0], median: steps[Math.floor((steps.length - 1) / 2)], max: steps[steps.length - 1] }
          : null,
        failing: counted.filter(lock => !lock.sound).length,
        blocked: tierLocks.filter(isBlocked).length,
      }
    }),
  }
}
