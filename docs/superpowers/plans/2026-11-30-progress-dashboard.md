# Progress Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A Herdr pane above the orchestrator session with per-tier quality tiles and a kanban of open work, read from one source of truth, `docs/roadmap.md`.

**Architecture:** `yarn progress --json` (repo script, game code) prints per-tier metrics. A Herdr mod `progress` (outside the repo) parses `docs/roadmap.md` itself, runs the script for tiles, and derives In progress / Review from `git worktree list` and `gh pr list`. The board never writes.

**Tech Stack:** TypeScript + tsx + vitest (repo); Herdr mod JS (`gpui-kit`, `gpui-base`, `herdr` modules).

**Spec:** `docs/superpowers/specs/2026-11-30-progress-dashboard-design.md`

## Global Constraints

- A puzzle counts under its room's section difficulty (`ConfigDemand.difficulty` from `seedDemandOf`), never the journey's tier.
- A tier's locks are `LOCK_ENTRIES` with that `tier` (`src/game/lockCatalogue.ts`), lessons included; a name ending in `-blocked` is left out of steps and counted as `blocked`.
- Debut targets (from `docs/game-design/PUZZLE_FAMILIES.md` §7.1): expert 8, master 4, wizard 2.
- Unit tests use made-up demands and locks, never authored content (no lock names from `src/game/locks`).
- No duration assertions in tests.
- Comments state current state and why, never history. Commits and changelog lines are one short line.
- The board never writes `docs/roadmap.md`.
- Milestone sections in `roadmap.md`, in order: `## Released: to triage`, `## Expert`, `## Master`, `## Wizard`.
- Repo work happens on branch `tools/progress-dashboard` (not `main`).

## Review Focus

1. `yarn progress` crashes (bad lock, tsx error): tiles show the first stderr line, the board still renders from `roadmap.md`. Task 4.
2. `gh` missing, offline or unauthenticated: board shows no Review column data, no crash; cards fall back to Open / In progress. Task 4.
3. `roadmap.md` missing or empty: one dim line "docs/roadmap.md not found", no crash. Task 4 self-check.
4. A card whose `branch:` has both a worktree and an open PR: goes to Review (the PR is the later state). Task 4 self-check.
5. A tier with no locks (wizard today) or no puzzles: tile shows "–", not `NaN` or a crash. Task 1 test.

---

### Task 1: Per-tier tally (pure)

**Files:**

- Create: `scripts/progress.ts`
- Test: `scripts/progress.spec.ts`

**Interfaces:**

- Consumes: `Difficulty`, `difficulties` (`src/data/difficultyLevels.ts`); `ConfigDemand` (`src/game/seeds/enumerateConfigs.ts`).
- Produces:

```ts
export type LockFact = { tier: Difficulty; name: string; mechanisms: string[]; steps: number | null; sound: boolean }
export type TierStats = {
  tier: Difficulty
  released: boolean
  puzzles: number                 // sum of demand.rooms at this difficulty
  familiesIntroduced: string[]    // familyIds whose first difficulty with rooms > 0 is this tier, sorted
  debutTarget: number | null      // DEBUT_TARGETS[tier] ?? null
  newMechanics: string[]          // mechanisms first used by a non-blocked lock of this tier (tier order = difficulties)
  locks: number                   // non-blocked locks
  steps: { min: number; median: number; max: number } | null  // over non-blocked locks with steps != null
  failing: number                 // non-blocked locks with sound === false
  blocked: number                 // locks whose name ends in "-blocked"
}
export type Progress = { tiers: TierStats[] }
export const DEBUT_TARGETS: Partial<Record<Difficulty, number>>
export const tally = (demands: readonly Pick<ConfigDemand, "familyId" | "difficulty" | "rooms">[], locks: readonly LockFact[], isReleased: (d: Difficulty) => boolean): Progress
```

- [ ] **Step 1: Write the failing tests** in `scripts/progress.spec.ts`, all with made-up data:
  - `"a family is introduced at the first tier it has rooms"`: demands `alpha/junior/3`, `alpha/expert/2`, `beta/expert/0`, `beta/master/1` → junior `familiesIntroduced` `["alpha"]`, expert `[]`, master `["beta"]`; expert `puzzles` 2.
  - `"blocked locks count apart and stay out of steps"`: expert locks `a` (steps 4, sound), `b` (steps 6, sound), `c` (steps 5, unsound), `x-blocked` (steps 1, unsound) → expert `steps` `{min:4, median:5, max:6}`, `failing` 1, `blocked` 1, `locks` 3.
  - `"a mechanic is new only in the first tier that uses it"`: junior lock `["lever"]`, expert lock `["lever","torch"]` → junior `newMechanics` `["lever"]`, expert `["torch"]`.
  - `"an empty tier has null steps and no NaN"`: no wizard locks → wizard `steps` `null`, `locks` 0, `puzzles` 0.
  - `"tiers come in difficulty order with targets"`: `tiers.map(t => t.tier)` equals `difficulties`; expert `debutTarget` 8, starter `null`.

- [ ] **Step 2: Run** `yarn vitest run scripts/progress.spec.ts` — Expected: FAIL, `tally` not exported.

- [ ] **Step 3: Implement `tally` and `DEBUT_TARGETS`** in `scripts/progress.ts`. Median of an even count: lower middle (deterministic integer). `DEBUT_TARGETS = { expert: 8, master: 4, wizard: 2 }` with a one-line comment pointing at `PUZZLE_FAMILIES.md` §7.1. No top-level side effects in this task.

- [ ] **Step 4: Run** `yarn vitest run scripts/progress.spec.ts` — Expected: PASS.

- [ ] **Step 5: Commit** `git add scripts/progress.ts scripts/progress.spec.ts && git commit -m "progress: per-tier tally of puzzles, families and lock steps"`

### Task 2: `yarn progress` CLI

**Files:**

- Modify: `scripts/progress.ts` (add a CLI entry, guarded so importing the module in tests runs nothing)
- Modify: `package.json` (`"progress": "tsx scripts/progress.ts"`)

**Interfaces:**

- Consumes: `tally` (Task 1); `seedDemandOf` (`src/worldGen/seedDemand`), `buildWorldConfigs`, `pinsFrom` (`src/mods/buildWorldConfigs`), `generatedWorldConfigs` (`src/data/generatedWorld`), `ALL_FAMILY_META` (`src/mods/allFamilyMeta`) — build demands exactly as `scripts/puzzleSeeds.ts:79`; `LOCK_ENTRIES`, `LOCK_CATALOGUE`, `LESSONS` (`src/game/lockCatalogue`) and `lockRow`/`mechanismsOf`/`lockChecks` (`scripts/lockTable.ts`) — build `LockFact`s as `scripts/lock.ts:102` builds rows; `isDifficultyReleased` (`src/data/difficultyLevels.ts`).
- Produces: `yarn -s progress --json` prints one `Progress` JSON object on stdout, nothing else; exit 0. Without `--json`: a readable per-tier table.

- [ ] **Step 1: Implement** the entry: guard with `import.meta.url === pathToFileURL(process.argv[1]).href`. Build `LockFact` from `lockRow` (`steps` `"–"` → `null`) plus `mechanismsOf(parsed.lock)` for the list.

- [ ] **Step 2: Verify JSON** — Run: `yarn -s progress --json | node -e 'const p=JSON.parse(require("fs").readFileSync(0));console.log(p.tiers.map(t=>t.tier+":"+t.puzzles+"/"+t.locks).join(" "))'`
      Expected: five tiers `starter … wizard`, puzzles > 0 for starter, junior, expert; locks > 0 for junior, expert, master.

- [ ] **Step 3: Verify table** — Run: `yarn -s progress` — Expected: one readable row per tier.

- [ ] **Step 4: Verify gates** — Run: `yarn check-types && yarn vitest run scripts/progress.spec.ts` — Expected: PASS.

- [ ] **Step 5: Commit** `git add scripts/progress.ts package.json && git commit -m "progress: yarn progress prints per-tier metrics"`

### Task 3: `docs/roadmap.md`, first fill

**Files:**

- Create: `docs/roadmap.md`
- Modify: `docs/review-camp-release.md` §0 (lines 6–103): replace the tier checklists by one paragraph pointing to `docs/roadmap.md`.

**Interfaces:**

- Produces: the format the mod parses (Task 4):
  - `## <Milestone>` headings, exactly the four in Global Constraints, in that order. A short intro paragraph above the first heading says the file is the single source of truth and the orchestrator moves cards.
  - Card: `- [ ] text` / `- [x] text`; indented lines continue it; an indented line `branch: <name>` links the card.
  - Optional `### <group>` subheadings inside a milestone (e.g. `### Build`, `### Checks in the game`) are kept as card groups.

- [ ] **Step 1: Move** every open item of §0 Starter and Junior into `## Released: to triage`, grouped `### Starter` / `### Junior`, text verbatim. Ticked items are dropped (they are done and released).
- [ ] **Step 2: Move** §0 Expert, Master, Wizard verbatim, ticked items included, into their milestones.
- [ ] **Step 3: Propose cards** from `docs/designer-todo.md`, `docs/playtest-backlog.md`, `docs/technical-debt.md` and open handovers (`docs/handover-*.md`): only items that block a release of that tier, each under `### Proposed`, one line with the source file in parentheses. Leave the source docs untouched.
- [ ] **Step 4: Verify** — Run: `grep -c '^- \[' docs/roadmap.md` and `grep '^## ' docs/roadmap.md` — Expected: card count ≥ the open §0 items; exactly the four headings in order.
- [ ] **Step 5: Commit** `git add docs/roadmap.md docs/review-camp-release.md && git commit -m "roadmap: one list of open work per release milestone"`

### Task 4: Herdr mod `progress`

Lives in `~/.config/herdr-app/mods/progress/` (not in the repo, no git). Model it on `mods/expert-release/main.js`. Read `~/.config/herdr-app/AGENTS.md` sections "Mods", "UI", "The `herdr` module", "Check before you finish".

**Files:**

- Create: `~/.config/herdr-app/mods/progress/mod.json`, `main.js`, `board.js`, `board.check.js`

**Interfaces:**

- Consumes: `docs/roadmap.md` format (Task 3); `yarn -s progress --json` → `Progress` (Tasks 1–2).
- Produces (`board.js`, pure, no `herdr` imports):

```js
// card: { milestone, group: string|null, text, done: boolean, branch: string|null }
export function parseRoadmap(text) // → { milestones: string[], cards: card[] }; null text → { milestones: [], cards: [] }
export function columnOf(card, worktreeBranches /* Set<string> */, prs /* Map<branch, {number, ci: "pass"|"fail"|"pending"|null}> */)
// → "done" | "review" | "progress" | "open"; done wins, then review (open PR), then progress (worktree), else open
export function defaultMilestone(milestones, cards) // first milestone other than "Released: to triage" with an open card, else the first
```

- [ ] **Step 1: Write `board.check.js`**: a plain `node board.check.js` self-check with `assert` covering: continuation lines join a card's text; `branch:` line sets `branch` and is not part of the text; `### group` sets `group`; null text gives empty lists; `columnOf` returns `"review"` when the branch has both a worktree and a PR (Review Focus 4), `"done"` for a ticked card with a PR; `defaultMilestone` skips "Released: to triage".
- [ ] **Step 2: Run** `node ~/.config/herdr-app/mods/progress/board.check.js` — Expected: fails, `board.js` missing.
- [ ] **Step 3: Implement `board.js`.**
- [ ] **Step 4: Run** the self-check — Expected: no output, exit 0.
- [ ] **Step 5: Implement `main.js` + `mod.json`.**
  - `mod.json`: `"place": "none"`, palette entry "Progress board" running `pane.split {direction: "down", mod: "progress"}`; the designer moves it above the session once (`pane.swap` / drag) and the layout keeps it.
  - Repo root: `/Users/matthijsgroen/projects/personal/pyramid-scheme`. Every command runs through a login shell so asdf's `yarn` and Homebrew's `gh` resolve: `exec("/bin/zsh", ["-lc", cmd], { cwd: ROOT, timeout })`.
  - Roadmap: `readTextFile` + `parseRoadmap` on start and on `watchFolder(ROOT + "/docs")`; it never waits on the commands below.
  - Metrics: `yarn -s progress --json` on start, on `watchFolder` of `docs/` and `src/game/locks/`, and every 10 min while `window().visible`. Non-zero exit or bad JSON → tiles show the first stderr line (Review Focus 1); the last good tiles stay until then replaced.
  - Branch state every 60 s while visible: `git worktree list --porcelain` (`branch refs/heads/<name>` lines) and `gh pr list --state open --json number,headRefName,statusCheckRollup`. A failed `gh` leaves `prs` empty, no error banner (Review Focus 2).
  - `if (checking()) return;` before any `exec`, timer or watch.
  - Render, top to bottom: a tile row, one tile per tier (`starter`…`wizard`; released tiers dimmed) showing puzzles, families introduced vs `debutTarget`, new mechanics, steps `min/median/max` (or "–"), failing + blocked; then a milestone picker (default `defaultMilestone`) with done/total; then four columns Open / In progress / Review / Done (Done collapsed, like `expert-release`'s toggle). A Review card shows `#number` and CI state; an In progress card its branch. Missing roadmap → "docs/roadmap.md not found" (Review Focus 3).
- [ ] **Step 6: Verify** — Run: `herdr-app check ~/.config/herdr-app/mods/progress` — Expected: exit 0, no warnings other than exec-during-check (there should be none).
- [ ] **Step 7: Verify by looking** — open the palette entry in the orchestrator tab, then `herdr-app status` and a screenshot (AGENTS.md "Seeing the window"). Expected: tiles with numbers matching `yarn -s progress`, the board on Expert, cards from `roadmap.md`. Show the designer the screenshot.

### Task 5: Retire the sidebar block, open the PR

**Files:**

- Modify: `~/.config/herdr-app/layouts/main-spotify.json` (remove the `expert-release` block)
- Delete: `~/.config/herdr-app/mods/expert-release/`
- Modify: `~/.config/herdr-app/AGENTS.local.md` (describe the `progress` mod instead)
- Modify: `CHANGELOG.md` — none: tooling only, not player-facing.

- [ ] **Step 1: Ask the designer** before removing the sidebar block (it is their layout). On yes: edit the layout, delete the mod folder, update `AGENTS.local.md`.
- [ ] **Step 2: Verify** — `herdr-app status` shows no errors; the sidebar has no expert block.
- [ ] **Step 3: Gate** — Run: `yarn check-types && yarn vitest run scripts/progress.spec.ts && yarn lint` — Expected: PASS.
- [ ] **Step 4: Push and PR** — `git push -u origin tools/progress-dashboard`, `gh pr create` (body: what the board shows, that `roadmap.md` replaces §0, the Proposed cards to triage). Wait with `yarn pr:wait <N>`, read every job's state.
