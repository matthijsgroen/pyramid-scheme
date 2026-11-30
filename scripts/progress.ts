#!/usr/bin/env tsx
/**
 * Per-tier quality numbers for the progress board: puzzles, families introduced, lock mechanics and steps.
 * Run: yarn progress [--json]
 */
import { generatedWorldConfigs } from "../src/data/generatedWorld"
import { seedDemandOf } from "../src/worldGen/seedDemand"
import { ALL_FAMILY_META } from "../src/mods/allFamilyMeta"
import { LESSONS, LOCK_CATALOGUE, LOCK_ENTRIES } from "../src/game/lockCatalogue"
import { isDifficultyReleased } from "../src/data/difficultyLevels"
import { lockRow, mechanismsOf } from "./lockTable"
import { tally, type LockFact } from "./progressTally"

// The baked world, not a rebuild: same rooms, a quarter second instead of minutes.
const demands = seedDemandOf(generatedWorldConfigs, ALL_FAMILY_META)
const locks: LockFact[] = LOCK_ENTRIES.map(entry => {
  const parsed = (entry.lesson ? LESSONS : LOCK_CATALOGUE)[entry.name]
  const row = lockRow(`${entry.tier}/${entry.path}`, parsed)
  return {
    tier: entry.tier,
    name: entry.name,
    mechanisms: mechanismsOf(parsed.lock),
    steps: row.steps === "–" ? null : Number(row.steps),
    sound: row.sound,
  }
})
const progress = tally(demands, locks, isDifficultyReleased)

if (process.argv.includes("--json")) console.log(JSON.stringify(progress))
else
  for (const t of progress.tiers) {
    const steps = t.steps ? `${t.steps.min}/${t.steps.median}/${t.steps.max}` : "–"
    const target = t.debutTarget == null ? "" : `/${t.debutTarget}`
    console.log(
      `${t.tier.padEnd(8)} puzzles ${String(t.puzzles).padStart(4)}  families +${t.familiesIntroduced.length}${target}` +
        `  locks ${t.locks} steps ${steps} failing ${t.failing} blocked ${t.blocked}` +
        `  new: ${t.newMechanics.join(", ") || "–"}`
    )
  }
