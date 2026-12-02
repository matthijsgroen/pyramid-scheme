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
 * | starter | 5×5  | continue   | —            | 13–18   | 0–3   | 15–19 | —        | 2ms          |
 * | junior  | 6×6  | noLoop     | noLoop ×1    | 18–25   | 0–5   | 22–30 | 1–3      | 7ms          |
 * | expert  | 7×7  | lineParity | lineParity×2 | 22–34   | 2–8   | 28–39 | 2–3      | 130ms        |
 * | master  | 8×8  | mustReach  | mustReach ×1 | 38–48   | 6–17  | 37–48 | 1–2      | 730ms        |
 * | wizard  | 8×8  | overspend  | overspend ×3 | 38–51   | 5–9   | 47–58 | 3–17     | 30ms         |
 *
 * **Master asks for one `mustReach`, not the table's two.** The lower rungs settle nearly every board on their
 * own: a full grid needed `mustReach` on about one thinning in forty, and twice on one in a hundred and fifty. The
 * top two tiers draw a fuller channel (60–85% of the grid), because a channel that fills its lines leaves the
 * counting rungs less slack, which is where `mustReach` and `overspend` start to bite.
 */
export const CANAL_CONFIG: Record<Difficulty, CanalOptions> = {
  starter: { size: 5, techniqueCap: "continue" },
  junior: { size: 6, techniqueCap: "noLoop", requires: { technique: "noLoop", times: 1 } },
  expert: { size: 7, techniqueCap: "lineParity", requires: { technique: "lineParity", times: 2 } },
  master: {
    size: 8,
    fill: [0.6, 0.85],
    turnBias: 3,
    techniqueCap: "mustReach",
    requires: { technique: "mustReach", times: 1 },
  },
  wizard: {
    size: 8,
    fill: [0.6, 0.85],
    turnBias: 3,
    techniqueCap: "overspend",
    requires: { technique: "overspend", times: 3 },
  },
}
