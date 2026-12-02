import type { Difficulty } from "@/data/difficultyLevels"
import type { CanalOptions } from "./generateCanal"

/**
 * The tiers of canal.md's difficulty table: a grid that grows to the phone's limit, and a ladder that adds one
 * rung a tier, each tier spending its own rung a set number of times.
 *
 * Measured over the 12 fixture boards a tier:
 *
 * | Tier    | Grid | Cap        | Requires     | Channel | Given | Steps | Own rung | Cost a board |
 * | ------- | ---- | ---------- | ------------ | ------- | ----- | ----- | -------- | ------------ |
 * | starter | 5×5  | continue   | —            | 13–18   | 2–3   | 15–19 | —        | 1ms          |
 * | junior  | 6×6  | noLoop     | noLoop ×1    | 18–25   | 2–5   | 21–30 | 1–3      | 4ms          |
 * | expert  | 7×7  | lineParity | lineParity×2 | 22–34   | 2–8   | 28–39 | 2–3      | 60ms         |
 * | master  | 8×8  | mustReach  | mustReach ×2 | 39–51   | 6–17  | 37–53 | 2–3      | 0.6–7s       |
 * | wizard  | 8×8  | overspend  | overspend ×3 | 38–51   | 5–9   | 47–58 | 3–17     | 20ms         |
 *
 * **Master is the dear tier, and that is accepted**: the lower rungs settle nearly every board on their own, so a
 * board that spends `mustReach` twice takes 56–610 draws (median about 310), 3.4s on average. Boards are made on a
 * build machine (puzzle-screens.md, seed lists). More thinning orders a draw did not help: ten took longer than
 * three. The top two tiers draw a fuller channel (60–85% of the grid), because a channel that fills its lines leaves
 * the counting rungs less slack, which is where `mustReach` and `overspend` start to bite.
 *
 * The two gentlest tiers keep at least two stretches dug, so a board opens with something in place (canal.md).
 */
export const CANAL_CONFIG: Record<Difficulty, CanalOptions> = {
  starter: { size: 5, techniqueCap: "continue", keepGiven: 2 },
  junior: { size: 6, techniqueCap: "noLoop", requires: { technique: "noLoop", times: 1 }, keepGiven: 2 },
  expert: { size: 7, techniqueCap: "lineParity", requires: { technique: "lineParity", times: 2 } },
  master: {
    size: 8,
    fill: [0.6, 0.85],
    turnBias: 3,
    techniqueCap: "mustReach",
    requires: { technique: "mustReach", times: 2 },
  },
  wizard: {
    size: 8,
    fill: [0.6, 0.85],
    turnBias: 3,
    techniqueCap: "overspend",
    requires: { technique: "overspend", times: 3 },
  },
}
