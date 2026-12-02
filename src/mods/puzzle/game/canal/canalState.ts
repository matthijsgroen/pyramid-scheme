import { produce } from "immer"
import { edgeBetween, lineCells, lineCount, linksOf, portsAt, type CanalPuzzleData } from "./canal"

// The channel as the player leaves it, per docs/instructions/state-models.md.
export type CanalState = {
  /** The stretches the player dug, as sorted edge ids. The given ones live on the puzzle and never come off. */
  dug: number[]
  /** Squares the player marked dry, as sorted cell ids: the channel stays out of them. */
  dry: number[]
  /** Earlier boards, oldest first — the undo stack. */
  past: { dug: number[]; dry: number[] }[]
}

// Deep enough that no session reaches it, bounded so a long one cannot grow without limit.
const UNDO_LIMIT = 200

export const createCanalState = (): CanalState => ({ dug: [], dry: [], past: [] })

/** Every stretch of channel on the board: the given ones and the player's. */
export const channelEdges = (puzzle: CanalPuzzleData, state: CanalState): Set<number> =>
  new Set([...puzzle.given, ...state.dug])

/** How many ways out of a cell the channel already uses, the river and the field counted as one each. */
export const channelDegree = (puzzle: CanalPuzzleData, channel: ReadonlySet<number>, cell: number): number =>
  portsAt(puzzle, cell) + linksOf(puzzle.size, cell).filter(link => channel.has(link.edge)).length

/** Whether the channel already joins two cells, so a stretch between them would close a ring. */
const joined = (puzzle: CanalPuzzleData, channel: ReadonlySet<number>, from: number, to: number): boolean => {
  const seen = new Set([from])
  const queue = [from]
  while (queue.length) {
    const cell = queue.pop()!
    if (cell === to) return true
    for (const link of linksOf(puzzle.size, cell))
      if (channel.has(link.edge) && !seen.has(link.other)) {
        seen.add(link.other)
        queue.push(link.other)
      }
  }
  return false
}

const remember = (state: CanalState) => {
  state.past.push({ dug: [...state.dug], dry: [...state.dry] })
  if (state.past.length > UNDO_LIMIT) state.past.shift()
}

/**
 * Dragging the channel from one cell into its neighbour.
 *
 * Back over a stretch the player dug takes it out again; onto fresh ground digs it. A stretch can be dug anywhere,
 * because the ladder settles stretches away from the channel too and a hint has to be a move the player can make;
 * it refuses only the two shapes a channel can never take (canal.md, board requirements): a third way into one
 * cell, and a ring. It does not touch a square the player marked dry: the mark comes off by tapping it again, never
 * by a drag passing over it. A given stretch is the board's and stays.
 */
export const stepCanal = produce((state: CanalState, puzzle: CanalPuzzleData, from: number, to: number) => {
  const edge = edgeBetween(puzzle.size, from, to)
  if (edge === undefined || puzzle.given.includes(edge)) return
  const at = state.dug.indexOf(edge)
  if (at >= 0) {
    remember(state)
    state.dug.splice(at, 1)
    return
  }
  const channel = channelEdges(puzzle, state)
  if (state.dry.includes(from) || state.dry.includes(to)) return
  if (channelDegree(puzzle, channel, from) >= 2 || channelDegree(puzzle, channel, to) >= 2) return
  if (joined(puzzle, channel, from, to)) return
  remember(state)
  state.dug.push(edge)
  state.dug.sort((a, b) => a - b)
})

/** Marks a square dry, or takes the mark off again. The channel's own squares take no mark. */
export const toggleDry = produce((state: CanalState, puzzle: CanalPuzzleData, cell: number) => {
  const at = state.dry.indexOf(cell)
  if (at < 0 && channelDegree(puzzle, channelEdges(puzzle, state), cell) > 0) return
  remember(state)
  if (at >= 0) state.dry.splice(at, 1)
  else {
    state.dry.push(cell)
    state.dry.sort((a, b) => a - b)
  }
})

export const undoCanal = produce((state: CanalState) => {
  const previous = state.past.pop()
  if (previous) {
    state.dug = previous.dug
    state.dry = previous.dry
  }
})

export const canUndoCanal = (state: CanalState): boolean => state.past.length > 0

/** How many cells of each line the channel runs through, rows then columns. */
export const lineTallies = (puzzle: CanalPuzzleData, state: CanalState): number[] => {
  const channel = channelEdges(puzzle, state)
  return Array.from(
    { length: 2 * puzzle.size },
    (_, line) => lineCells(puzzle.size, line).filter(cell => channelDegree(puzzle, channel, cell) > 0).length
  )
}

export type LineStatus = "open" | "met" | "over"

/** Per line: still owed, exactly met, or past its count — the only error this board shows (canal.md). */
export const lineStatuses = (puzzle: CanalPuzzleData, state: CanalState): LineStatus[] =>
  lineTallies(puzzle, state).map((tally, line) => {
    const count = lineCount(puzzle, line)
    return tally === count ? "met" : tally > count ? "over" : "open"
  })

/**
 * The channel walked from the river: every cell in order for as long as it runs on. A finished board walks all
 * the way to the field.
 */
export const channelFromInlet = (puzzle: CanalPuzzleData, state: CanalState): number[] => {
  const channel = channelEdges(puzzle, state)
  const path = [puzzle.inlet.cell]
  let previous: number | undefined
  for (;;) {
    const here = path[path.length - 1]
    const next = linksOf(puzzle.size, here).find(link => channel.has(link.edge) && link.other !== previous)
    if (!next || path.includes(next.other)) return path
    previous = here
    path.push(next.other)
  }
}

/**
 * One channel from the river to the field, matching every count. Walking from the river has to reach the field
 * and use every stretch on the board on the way: a stretch it never reaches is a second piece.
 */
export const isCanalSolved = (puzzle: CanalPuzzleData, state: CanalState): boolean => {
  const path = channelFromInlet(puzzle, state)
  if (path[path.length - 1] !== puzzle.outlet.cell) return false
  if (path.length - 1 !== channelEdges(puzzle, state).size) return false
  return lineStatuses(puzzle, state).every(status => status === "met")
}
