import type { Grade } from "@/game/families/familyMeta"
import { mulberry32, shuffle } from "@/game/random"
import { SIDES, linksOf, neighbourOf, pathEdges, type CanalPuzzleData, type Port, type Side } from "./canal"
import { carriedEdges, readCounts, solveCanalByTechniques, techniquesFor, type DemandId } from "./techniques"

export type CanalPuzzle = CanalPuzzleData & {
  /** The channel the board was drawn from, river to field. */
  solution: number[]
  /** Carried so hints stay inside the same ladder the board was accepted under. */
  techniqueCap: DemandId
}

/** Where the field's opening lies against the river's (canal.md, difficulty knobs). */
export type Placement = "opposite" | "adjacent" | "same" | "any"

export type CanalOptions = {
  size: number
  /** The highest rung a board may demand. */
  techniqueCap?: DemandId
  /** The rung the tier introduces, and how many times a solve has to spend it. */
  requires?: { technique: DemandId; times: number }
  /** How much more often the walk turns than runs straight. */
  turnBias?: number
  /** The share of the grid the channel covers, at least and at most. */
  fill?: [number, number]
  placement?: Placement
  /** Thinning stops before fewer than this many stretches are left dug: a gentle board opens with a few (canal.md). */
  keepGiven?: number
}

// Master asks for two `mustReach` a board, which about one draw in 350 delivers; the build machine pays for it.
const MAX_ATTEMPTS = 3000

/** How many orders one channel is thinned in before another channel is drawn. */
const THINNINGS = 3

const OPPOSITE: Record<Side, Side> = { n: "s", s: "n", e: "w", w: "e" }

const outwardSides = (size: number, cell: number): Side[] =>
  SIDES.filter(side => neighbourOf(size, cell, side) === undefined)

const placed = (placement: Placement, inlet: Side, outlet: Side) => {
  switch (placement) {
    case "any":
      return true
    case "same":
      return inlet === outlet
    case "opposite":
      return OPPOSITE[inlet] === outlet
    case "adjacent":
      return inlet !== outlet && OPPOSITE[inlet] !== outlet
  }
}

const pick = <T>(items: readonly T[], random: () => number): T => items[Math.floor(random() * items.length)]

/**
 * A self-avoiding walk from an opening on the edge to another, biased for turns: a straight run across the grid is
 * a board with nothing in it (canal.md, generation). It backs out of a dead end rather than giving up, within a
 * budget, so a long channel on a full grid is found as readily as a short one.
 */
const drawChannel = (
  size: number,
  random: () => number,
  { turnBias = 2, fill = [0.45, 0.7], placement = "any" }: CanalOptions
): { path: number[]; inlet: Port; outlet: Port } | undefined => {
  const boundary = Array.from({ length: size * size }, (_, cell) => cell).filter(
    cell => outwardSides(size, cell).length > 0
  )
  const start = pick(boundary, random)
  const inlet: Port = { cell: start, side: pick(outwardSides(size, start), random) }
  const least = Math.round(fill[0] * size * size)
  const most = Math.round(fill[1] * size * size)
  const target = least + Math.floor(random() * (most - least + 1))
  const path = [start]
  const visited = new Set(path)
  let budget = 40 * size * size
  let outlet: Port | undefined
  const walk = (heading: Side): boolean => {
    if (budget-- <= 0) return false
    const here = path[path.length - 1]
    if (path.length >= target && here !== start) {
      const ways = outwardSides(size, here).filter(side => placed(placement, inlet.side, side))
      if (ways.length) {
        outlet = { cell: here, side: pick(ways, random) }
        return true
      }
    }
    if (path.length >= most) return false
    // A weighted shuffle of the ways on: each pick leaves the pool, so a turn is tried before a straight run more often.
    const pool = linksOf(size, here)
      .filter(link => !visited.has(link.other))
      .map(link => ({ link, weight: link.side === heading ? 1 : turnBias }))
    while (pool.length) {
      let roll = random() * pool.reduce((sum, entry) => sum + entry.weight, 0)
      const index = Math.max(
        0,
        pool.findIndex(entry => (roll -= entry.weight) < 0)
      )
      const [{ link }] = pool.splice(index, 1)
      path.push(link.other)
      visited.add(link.other)
      if (walk(link.side)) return true
      path.pop()
      visited.delete(link.other)
    }
    return false
  }
  return walk(OPPOSITE[inlet.side]) && outlet ? { path, inlet, outlet } : undefined
}

/** Whether the loop below would have kept this board, and what the ladder needed to settle it. */
export const gradeCanal = (board: CanalPuzzle, options: CanalOptions): Grade | null => {
  const { techniqueCap = "overspend", requires } = options
  const result = solveCanalByTechniques(board, techniquesFor(techniqueCap))
  if (!result.settled) return null
  const answer = new Set(pathEdges(board.size, board.solution))
  const carried = carriedEdges(result.board)
  if (carried.length !== answer.size || carried.some(edge => !answer.has(edge))) return null
  if (requires && result.steps.filter(step => step.technique === requires.technique).length < requires.times)
    return null
  return { steps: result.steps.length, deepest: result.deepest }
}

/**
 * Draw, derive, then thin (canal.md, generation): a channel, its counts read off it, then every stretch dug in
 * and taken out again one at a time for as long as the technique solver still finishes unaided. Every step of the
 * accepted solve was forced, so the board has exactly one channel.
 */
export const generateCanal = (seed: number, options: CanalOptions, attempts: number = MAX_ATTEMPTS): CanalPuzzle => {
  const { size, techniqueCap = "overspend", keepGiven = 0 } = options
  const allowed = techniquesFor(techniqueCap)
  for (let attempt = 0; attempt < attempts; attempt++) {
    const random = mulberry32(seed * 7919 + attempt)
    const drawn = drawChannel(size, random, options)
    if (!drawn) continue
    const { path, inlet, outlet } = drawn
    const { rows, cols } = readCounts(size, path)
    // One channel thins differently in another order, and the order decides which rungs the board ends up needing.
    for (let order = 0; order < THINNINGS; order++) {
      let given = pathEdges(size, path)
      for (const edge of shuffle([...given], random)) {
        if (given.length <= keepGiven) break
        const trial = given.filter(other => other !== edge)
        if (solveCanalByTechniques({ size, inlet, outlet, rows, cols, given: trial }, allowed, false).settled)
          given = trial
      }
      const board: CanalPuzzle = {
        size,
        inlet,
        outlet,
        rows,
        cols,
        given: [...given].sort((a, b) => a - b),
        solution: path,
        techniqueCap,
      }
      if (gradeCanal(board, options)) return board
    }
  }
  throw new Error(`generateCanal: no board meeting the tier's gates (size=${size}, seed=${seed})`)
}
