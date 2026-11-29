import { mulberry32 } from "@/game/random"
import type { Grade } from "@/game/families/familyMeta"
import {
  forkCount,
  playLine,
  shortestLine,
  totalOf,
  type Capacities,
  type CanistersPuzzle,
  type Volumes,
} from "./canisters"

export type CanistersOptions = {
  /** How many volumes are asked for in turn. */
  legs: number
  /** How many canisters stand on the bench. Three at least — two can only be poured back and forth. */
  canisters: number
  /** The full canister's size, which is also all the water there is. */
  maxCapacity: number
  /** The shortest a leg's own line may be, and the difficulty dial (canisters.md tiers). */
  minLine: number
  /**
   * The longest a leg's own line may be — the ceiling that makes a tier teach one thing.
   *
   * Without it `minLine` is a floor over a lottery: a starter room asking for a two-pour measure and a
   * starter room asking for a seven-pour leftover chain are the same tier, and a player who meets the
   * second one first has met the whole family at once. The ceiling is what lets starter be the pour and
   * junior be the leftover.
   */
  maxLine: number
  /** How many of a leg's pours must fork, so a board is decided rather than walked. */
  minForks: number
  /** Slack on top of the optimal line, in moves. Starter is forgiving; everything above is exact. */
  slack?: number
  /**
   * Half the boards open by pouring the full canister into the SMALLEST. With three canisters the shortest line
   * is always the round the water makes, one way or the other; without this nearly every board goes the same
   * way round, and the board is a recipe rather than a choice.
   */
  eitherWay?: boolean
  /**
   * Half the boards start with the water in two canisters instead of one full one: no fixed round to start from,
   * and the full start stays common enough that a board does not read as a new family.
   */
  splitStart?: boolean
}

const MAX_ATTEMPTS = 600

/**
 * Sets of canisters worth pouring between: the big one full, and the rest able to take it between them.
 *
 * **The others must hold the big one between them** or the water has nowhere to go and the board is over
 * in a pour. That single condition is what makes a set playable.
 */
const setsFor = (canisters: number, maxCapacity: number): Capacities[] => {
  const out: Capacities[] = []
  const build = (rest: number, below: number, chosen: number[]) => {
    if (rest === 0) {
      const big = chosen[0]
      const others = chosen.slice(1).reduce((sum, each) => sum + each, 0)
      if (others >= big) out.push([...chosen])
      return
    }
    for (let size = below - 1; size >= 2; size--) build(rest - 1, size, [...chosen, size])
  }
  for (let big = 6; big <= maxCapacity; big++) build(canisters - 1, big, [big])
  return out
}

/** The big canister's worth of water, part of it poured into one other canister already: both hold some, neither
 * is full, so the board starts somewhere the round does not. */
const splitWater = (capacities: Capacities, random: () => number): Volumes => {
  const other = 1 + Math.floor(random() * (capacities.length - 1))
  const inOther = 1 + Math.floor(random() * (capacities[other] - 1))
  return capacities.map((each, index) => (index === 0 ? each - inOther : index === other ? inOther : 0))
}

/**
 * Draw-and-measure (canisters.md: draw a set, then a volume it can reach). A board is a set of canisters, the
 * big one full, a run of targets and a budget. Nothing is carved and nothing hidden, so generation can only
 * fail on being too easy.
 */
export const generateCanisters = (seed: number, options: CanistersOptions): CanistersPuzzle => {
  const random = mulberry32(seed)
  const { legs, canisters, maxCapacity, minLine, maxLine, minForks, slack = 0, eitherWay, splitStart } = options
  // Which way round this board opens, decided once so a board is not redrawn into the commoner way.
  const smallestFirst = eitherWay === true && random() < 0.5
  const split = splitStart === true && random() < 0.5
  const sets = setsFor(canisters, maxCapacity)

  let nearest: CanistersPuzzle | undefined
  let nearestScore = -Infinity

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const capacities = sets[Math.floor(random() * sets.length)]
    const start: Volumes = split
      ? splitWater(capacities, random)
      : capacities.map((each, index) => (index === 0 ? each : 0))
    const total = totalOf(start)

    const targets: number[] = []
    let at = start
    let budget = 0
    let shortestLeg = Infinity
    let forks = Infinity

    for (let leg = 0; leg < legs; leg++) {
      // Only amounts the water could actually stand at: never more than the total, never more than a
      // canister holds, and not one that is already standing there.
      const wanted = Array.from({ length: Math.min(total, Math.max(...capacities)) }, (_u, i) => i + 1).filter(
        volume => !at.includes(volume)
      )
      if (wanted.length === 0) break
      const target = wanted[Math.floor(random() * wanted.length)]
      const line = shortestLine(capacities, at, target)
      if (line === null || line.length === 0 || line.length > maxLine) break
      if (eitherWay && leg === 0 && (line[0].to === capacities.length - 1) !== smallestFirst) break
      shortestLeg = Math.min(shortestLeg, line.length)
      forks = Math.min(forks, forkCount(capacities, at, line))
      targets.push(target)
      budget += line.length
      at = playLine(capacities, at, line)
    }

    if (targets.length < legs) continue
    const puzzle: CanistersPuzzle = { capacities, start, targets, budget: budget + slack }
    if (shortestLeg >= minLine && forks >= minForks) return puzzle
    const score = Math.min(shortestLeg, forks * 2)
    if (score > nearestScore) {
      nearestScore = score
      nearest = puzzle
    }
  }
  return nearest ?? { capacities: [8, 5, 3], start: [8, 0, 0], targets: [4], budget: 7 + slack }
}

/** The generator's own acceptance gate, read back off a finished board. */
export const gradeCanisters = (puzzle: CanistersPuzzle, options: CanistersOptions): Grade | null => {
  const { capacities, start, targets } = puzzle
  let at: Volumes = start
  let steps = 0
  let forks = Infinity
  for (const target of targets) {
    const line = shortestLine(capacities, at, target)
    if (line === null || line.length === 0) return null
    forks = Math.min(forks, forkCount(capacities, at, line))
    steps += line.length
    at = playLine(capacities, at, line)
  }
  if (steps > puzzle.budget) return null
  return { steps, deepest: forks >= options.minForks ? "fork" : "pour" }
}
