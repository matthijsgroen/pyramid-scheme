import { edgeCells, linksOf, pathEdges } from "@/mods/puzzle/game/canal/canal"
import type { CanalPuzzle } from "@/mods/puzzle/game/canal/generateCanal"
import { channelEdges, type CanalState } from "@/mods/puzzle/game/canal/canalState"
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
  /** How many stretches the move digs; unset on a mistake, which asks for nothing. */
  dig?: number
  /** The stretches the move digs — drawn hatched, the marking its words name. */
  hatched: ReadonlySet<number>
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

/**
 * The next thing to say to the player: a stretch dug where the answer has none first, because every rung reasons
 * from what is dug (canal.md, hints); otherwise the next stretch the ladder can dig, inside the board's own cap.
 *
 * **The board only holds what was dug**, so a rung that settles a dry square or closes an edge leaves nothing
 * for the player to do. The solve runs past those to the first rung that digs, and the reason given is the
 * hardest of the ones before it that bear on the squares it digs from — the step a player has to see, with the
 * move they can make.
 */
export const buildCanalHint = (puzzle: CanalPuzzle, state: CanalState): CanalHint | undefined => {
  const { size } = puzzle
  const answer = new Set(pathEdges(size, puzzle.solution))
  const wrong = state.dug.find(edge => !answer.has(edge))
  if (wrong !== undefined) {
    const cells = edgeCells(size, wrong)
    return {
      key: "mistake",
      params: {},
      hatched: new Set([wrong]),
      marked: new Set(),
      lines: new Set(),
      focus: cells[0],
    }
  }

  const allowed = techniquesFor(puzzle.techniqueCap)
  const board = createCanalBoard(puzzle, channelEdges(puzzle, state))
  const before: CanalStep[] = []
  for (let guard = 0; guard < 400; guard++) {
    const step = nextCanalStep(puzzle, board, allowed)
    if (!step) return undefined
    const digs = step.decisions.flatMap(decision =>
      decision.kind === "edge" && decision.to === "on" && stillChanges(board, decision) ? [decision.edge] : []
    )
    if (!digs.length) {
      for (const decision of step.decisions) applyDecision(puzzle, board, decision)
      before.push(step)
      continue
    }
    // What the dig stands on: the squares it joins, and every way out of the square it starts from.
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
      dig: digs.length,
      hatched: new Set(digs),
      marked: new Set(reason === step ? [step.cells[0]] : reason.cells),
      lines: new Set(reason.lines),
      focus: step.cells[0],
    }
  }
  return undefined
}
