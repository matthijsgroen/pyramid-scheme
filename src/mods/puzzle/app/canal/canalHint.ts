import { edgeCells, linksOf, pathEdges } from "@/mods/puzzle/game/canal/canal"
import type { CanalPuzzle } from "@/mods/puzzle/game/canal/generateCanal"
import { channelEdges, isCanalSolved, type CanalState } from "@/mods/puzzle/game/canal/canalState"
import {
  applyDecision,
  createCanalBoard,
  demandRank,
  nextCanalStep,
  stillChanges,
  techniquesFor,
  type CanalStep,
} from "@/mods/puzzle/game/canal/techniques"

export type CanalHint = {
  /** Translation key under `canal.hint` for the reason. */
  key: string
  params: CanalStep["params"]
  /**
   * What the move asks, and of how many: dig stretches or mark squares dry. Unset on a mistake, which asks for
   * nothing.
   */
  move?: { kind: "dig" | "dry"; count: number }
  /** The stretches the move digs — drawn hatched, the marking its words name. */
  hatched: ReadonlySet<number>
  /** The squares the move marks dry — hatched too. */
  hatchedCells: ReadonlySet<number>
  /** The squares the reason argues from — ringed, never hatched. */
  marked: ReadonlySet<number>
  /** The rows and columns whose counts the reason reads. */
  lines: ReadonlySet<number>
  /** The square the hint is about, where the keys' cursor goes. */
  focus: number
}

/** "row" or "col", for a reason that reads one line. */
const lineWord = (size: number, step: CanalStep) => (step.lines.length ? (step.lines[0] < size ? ".row" : ".col") : "")

const keyOf = (size: number, step: CanalStep) =>
  [step.technique, step.variant].filter(Boolean).join(".") + lineWord(size, step)

const touches = (size: number, step: CanalStep, cells: ReadonlySet<number>) =>
  step.decisions.some(decision =>
    decision.kind === "cell" ? cells.has(decision.cell) : edgeCells(size, decision.edge).some(cell => cells.has(cell))
  )

const mistake = (key: string, focus: number, hatched: number[], hatchedCells: number[]): CanalHint => ({
  key,
  params: {},
  hatched: new Set(hatched),
  hatchedCells: new Set(hatchedCells),
  marked: new Set(),
  lines: new Set(),
  focus,
})

/**
 * The next thing to say to the player: a stretch dug or a square marked dry where the answer disagrees first,
 * because every rung reasons from what is on the board (canal.md, hints); otherwise the next thing the ladder
 * settles that the player can put on the board — a stretch to dig or a square to mark dry — inside the board's own
 * cap.
 *
 * **A dug square without its stretches, and a closed edge, cannot be drawn.** So the solve runs past rungs that
 * only settle those to the first one the player can act on, and the reason given is the hardest of the rungs
 * before it that bear on the squares it is about — the step a player has to see, with the move they can make.
 */
export const buildCanalHint = (puzzle: CanalPuzzle, state: CanalState): CanalHint | undefined => {
  const { size } = puzzle
  if (isCanalSolved(puzzle, state)) return undefined
  const answer = new Set(pathEdges(size, puzzle.solution))
  const wrong = state.dug.find(edge => !answer.has(edge))
  if (wrong !== undefined) return mistake("mistake.stretch", edgeCells(size, wrong)[0], [wrong], [])
  const path = new Set(puzzle.solution)
  const wet = state.dry.find(cell => path.has(cell))
  if (wet !== undefined) return mistake("mistake.dry", wet, [], [wet])

  const allowed = techniquesFor(puzzle.techniqueCap)
  const board = createCanalBoard(puzzle, channelEdges(puzzle, state), state.dry)
  const before: CanalStep[] = []
  for (let guard = 0; guard < 400; guard++) {
    const step = nextCanalStep(puzzle, board, allowed)
    if (!step) return undefined
    const live = step.decisions.filter(decision => stillChanges(board, decision))
    const digs = live.flatMap(decision => (decision.kind === "edge" && decision.to === "on" ? [decision.edge] : []))
    const dries = live.flatMap(decision => (decision.kind === "cell" && decision.to === "dry" ? [decision.cell] : []))
    if (!digs.length && !dries.length) {
      for (const decision of step.decisions) applyDecision(puzzle, board, decision)
      before.push(step)
      continue
    }
    // What the move stands on: the squares it is about, and every way out of the first of them.
    const bearing = new Set([...step.cells, ...linksOf(size, step.cells[0]).map(link => link.other)])
    let cause: CanalStep | undefined
    for (const earlier of [...before].reverse()) {
      if (!touches(size, earlier, bearing)) continue
      for (const cell of earlier.cells) bearing.add(cell)
      if (!cause || demandRank(earlier.technique) > demandRank(cause.technique)) cause = earlier
    }
    // A channel going on the only way it has left is the move itself; what shut the other ways is the reason.
    const reason =
      cause && (step.technique === "continue" || demandRank(cause.technique) > demandRank(step.technique))
        ? cause
        : step
    return {
      key: keyOf(size, reason),
      params: reason.params,
      move: digs.length ? { kind: "dig", count: digs.length } : { kind: "dry", count: dries.length },
      hatched: new Set(digs),
      hatchedCells: new Set(digs.length ? [] : dries),
      marked: new Set(reason === step ? (digs.length ? [step.cells[0]] : []) : reason.cells),
      lines: new Set(reason.lines),
      focus: step.cells[0],
    }
  }
  return undefined
}
