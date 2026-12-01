import type { Difficulty } from "@/data/difficultyLevels"
import type { CanalOptions } from "./generateCanal"

/**
 * The tiers of canal.md's difficulty table: a grid that grows to the phone's limit, and a ladder that adds one
 * rung a tier, each tier spending its own rung a set number of times.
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
