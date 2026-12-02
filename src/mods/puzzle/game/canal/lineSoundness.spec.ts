import { describe, expect, it } from "vitest"
import { mulberry32 } from "@/game/random"
import { cellAt, edgeBetween, type CanalPuzzleData } from "./canal"
import { DRY, DUG, OFF, ON, UNKNOWN, applyDecision, createCanalBoard, nextCanalStep } from "./techniques"

const SIZE = 6

const puzzleWith = (row0: number, inletRow: number, outletRow: number): CanalPuzzleData => ({
  size: SIZE,
  // Both on the west edge, below the row under test, so neither opening touches it.
  inlet: { cell: cellAt(SIZE, inletRow, 0), side: "w" },
  outlet: { cell: cellAt(SIZE, outletRow, SIZE - 1), side: "e" },
  rows: [row0, ...new Array<number>(SIZE - 1).fill(SIZE)],
  cols: new Array<number>(SIZE).fill(SIZE),
  given: [],
})

/** Every way to settle the unknown squares of a row so it holds exactly `count` dug ones. */
const rowFillings = (row: number[], count: number): number[][] => {
  const unknown = row.flatMap((state, index) => (state === UNKNOWN ? [index] : []))
  const out: number[][] = []
  for (let choice = 0; choice < 2 ** unknown.length; choice++) {
    const filled = [...row]
    unknown.forEach((index, bit) => (filled[index] = (choice >> bit) & 1 ? DUG : DRY))
    if (filled.filter(state => state === DUG).length === count) out.push(filled)
  }
  return out
}

/** Every way to settle the unknown edges across a cut so the channel crosses it with the parity it must. */
const cutFillings = (cut: number[], odd: boolean): number[][] => {
  const unknown = cut.flatMap((state, index) => (state === UNKNOWN ? [index] : []))
  const out: number[][] = []
  for (let choice = 0; choice < 2 ** unknown.length; choice++) {
    const filled = [...cut]
    unknown.forEach((index, bit) => (filled[index] = (choice >> bit) & 1 ? ON : OFF))
    if (filled.filter(state => state === ON).length % 2 === (odd ? 1 : 0)) out.push(filled)
  }
  return out
}

/**
 * **A rung that reasons inside one line must agree with every legal filling of that line.**
 *
 * Stronger than checking against a generated board's answer: a board only ever shows the states its own solve
 * visits, and a counting rung can be wrong in a shape no board takes. Random rows and random cuts cover those.
 */
describe("canal line-local soundness", () => {
  it("never settles a square of a counted row against a filling the count allows", () => {
    const random = mulberry32(11)
    const bad: string[] = []
    for (let trial = 0; trial < 3000 && bad.length < 5; trial++) {
      const row = Array.from({ length: SIZE }, () => (random() < 0.5 ? UNKNOWN : random() < 0.5 ? DUG : DRY))
      const count = Math.floor(random() * (SIZE + 1))
      const legal = rowFillings(row, count)
      if (!legal.length) continue
      const puzzle = puzzleWith(count, 3, 4)
      const board = createCanalBoard(puzzle, [])
      row.forEach((state, col) => {
        if (state !== UNKNOWN)
          applyDecision(puzzle, board, { kind: "cell", cell: col, to: state === DUG ? "dug" : "dry" })
      })
      for (const technique of ["lineDone", "lineFull"] as const) {
        const step = nextCanalStep(puzzle, board, [technique])
        if (!step || step.lines[0] !== 0) continue
        const wrong = step.decisions.find(
          decision =>
            decision.kind === "cell" &&
            legal.some(filling => (filling[decision.cell] === DUG) !== (decision.to === "dug"))
        )
        if (wrong) bad.push(`${technique}: row ${row.join("")} count ${count} said ${JSON.stringify(wrong)}`)
      }
    }
    expect(bad).toEqual([])
  })

  it("never settles a way across a cut against a crossing the parity allows", () => {
    const random = mulberry32(13)
    const bad: string[] = []
    for (let trial = 0; trial < 3000 && bad.length < 5; trial++) {
      // The river above the cut between rows 2 and 3 or below it, the field below: odd or even crossings.
      const inletRow = random() < 0.5 ? 1 : 4
      const puzzle = puzzleWith(SIZE, inletRow, 5)
      const odd = inletRow < 3
      const cut = Array.from({ length: SIZE }, () => (random() < 0.4 ? UNKNOWN : random() < 0.5 ? ON : OFF))
      const legal = cutFillings(cut, odd)
      if (!legal.length) continue
      const edges = cut.map((_, col) => edgeBetween(SIZE, cellAt(SIZE, 2, col), cellAt(SIZE, 3, col))!)
      const board = createCanalBoard(puzzle, [])
      cut.forEach((state, col) => {
        if (state !== UNKNOWN)
          applyDecision(puzzle, board, { kind: "edge", edge: edges[col], to: state === ON ? "on" : "off" })
      })
      const step = nextCanalStep(puzzle, board, ["lineParity"])
      if (!step || step.lines.join() !== "2,3") continue
      const wrong = step.decisions.find(
        decision =>
          decision.kind === "edge" &&
          legal.some(filling => (filling[edges.indexOf(decision.edge)] === ON) !== (decision.to === "on"))
      )
      if (wrong) bad.push(`cut ${cut.join("")} odd ${odd} said ${JSON.stringify(wrong)}`)
    }
    expect(bad).toEqual([])
  })
})
