import { describe, expect, it } from "vitest"
import { difficulties } from "@/data/difficultyLevels"
import { mulberry32 } from "@/game/random"
import { pathEdges } from "./canal"
import { FIXTURE } from "./boards.fixture"
import { TECHNIQUES, applyDecision, createCanalBoard, nextCanalStep, type CanalDecision } from "./techniques"

/**
 * **A rung never says something the answer disagrees with.**
 *
 * Generation only ever solves from the board it is about to ship, so it walks one path per board. A player reaches
 * states generation never sees — any stretches of the answer dug in any order — and a rung that is wrong only
 * there ships a hint that lies. So every rung is run from such states, the whole ladder whatever the board's tier,
 * and each decision is checked against the channel the board was drawn from.
 */
describe("canal soundness", () => {
  it.each(difficulties)("never contradicts the answer on a %s board", { timeout: 120_000 }, difficulty => {
    for (const [index, board] of FIXTURE[difficulty].slice(0, 4).entries()) {
      const path = new Set(board.solution)
      const answer = new Set(pathEdges(board.size, board.solution))
      const agrees = (decision: CanalDecision) =>
        decision.kind === "cell"
          ? (decision.to === "dug") === path.has(decision.cell)
          : (decision.to === "on") === answer.has(decision.edge)
      const random = mulberry32(index * 31 + 7)
      for (let trial = 0; trial < 4; trial++) {
        // A state a player can be in: the given stretches, plus any of the answer's dug and any dry ground marked.
        const dug = [...answer].filter(edge => board.given.includes(edge) || random() < 0.4)
        const dry = Array.from({ length: board.size * board.size }, (_, cell) => cell).filter(
          cell => !path.has(cell) && random() < 0.3
        )
        const solving = createCanalBoard(board, dug, dry)
        for (let guard = 0; guard < 400; guard++) {
          const step = nextCanalStep(board, solving, TECHNIQUES)
          if (!step) break
          for (const decision of step.decisions) {
            expect({ decision, why: `${step.technique}.${step.variant ?? ""}`, agrees: agrees(decision) }).toEqual({
              decision,
              why: `${step.technique}.${step.variant ?? ""}`,
              agrees: true,
            })
            applyDecision(board, solving, decision)
          }
          expect(solving.broken).toBe(false)
        }
      }
    }
  })
})
