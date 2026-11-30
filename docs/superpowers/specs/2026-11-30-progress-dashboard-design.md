# Progress dashboard in Herdr

## Why

The designer wants focus on what is still open on the way to the last release (wizard). Today Herdr's sidebar shows
one small block, `expert-release`, with the `### Expert` checklist of `docs/review-camp-release.md`. That is too
little: no other tiers, no quality numbers, no view of what agents are doing.

This is the first of two projects. The second: one orchestrator Claude session in the repo root that hands work to
subagents in their own worktrees (no Warp worktrees any more). The dashboard is built so it already shows that
work, but the orchestrator workflow itself is out of scope here.

## Goals

- A pane above the orchestrator session, in the same Herdr tab: stat tiles on top, a kanban board below.
- One source of truth for open work: `docs/roadmap.md`, every card tied to a release milestone
  (expert, master, wizard). Starter and junior are released; their open §0 items go into one list,
  `## Released: to triage`, which the designer walks to mark each done or still open. What stays open there is
  post-release work; the board opens on the first unreleased milestone with open cards.
- Quality numbers per tier: puzzle families introduced, puzzles, steps per lock.

## Non-goals

- Dragging cards in Herdr. Cards move because the orchestrator (or the designer) edits `docs/roadmap.md`, or because
  the board derives the state (see Columns).
- Trend over time. Can come later by committing the metrics output (approach B below).
- The orchestrator workflow and worktree cleanup (next project).

## Anti-goals

- A second list that drifts from the docs. Once `roadmap.md` exists, the tier checklists in
  `review-camp-release.md` §0 move into it and that section points to it; there is never a card in two places.
- Metrics computed by a copy of game logic in the mod. Numbers come from the game's own code.

## Approaches

- **A. Repo script, the mod runs it (chosen).** `scripts/progress.ts` (`yarn progress --json`) prints JSON using
  the game's own code; the mod `exec`s it. One calculation, testable in the repo, nothing generated to commit. Costs
  a few seconds of tsx start-up per refresh, in the background.
- B. Same script writes `docs/progress.json`, committed; the mod only reads it. Simplest mod and gives history, but
  someone must run it or it goes stale, and every PR gets diff noise.
- C. Metrics inside the mod (JS parsing `.lock` files). Rejected: duplicates the lock parser and solver.

Designer picked A.

## The source: `docs/roadmap.md`

One section per milestone, cards as checklist items. Format (builder may refine, keep it hand-editable):

```markdown
## Expert

- [ ] Traps: hearts full on the coming-home screen after trap damage
      branch: camp/trap-hearts
- [ ] Art: expert/wall-face, expert/threshold, door/ward-expert
- [x] ...
```

- `- [ ]` open, `- [x]` done. Indented continuation lines belong to the card.
- Optional `branch: <name>` line links a card to a branch; that is how the board finds its worktree and PR.
- First fill: move the tier checklists from `review-camp-release.md` §0, then walk `designer-todo.md`,
  `playtest-backlog.md`, `technical-debt.md` and the open handovers, and propose cards per milestone for the
  designer to approve ("partly still to identify"). Items that are not release work stay where they are.
- The proposed cards go straight into `roadmap.md` in the same PR as the board; the designer strikes or moves them
  in review (builder's call).

## Columns

- **Open**: unchecked card, no branch, or a branch with no worktree and no PR.
- **In progress**: unchecked card whose branch has a worktree (`git worktree list`).
- **Review**: unchecked card whose branch has an open PR (`gh pr list --json`), with CI state.
- **Done**: checked card. Collapsed by default.

The orchestrator moves cards by writing `branch:` and ticking boxes; the board never writes.

## Tiles

Per tier (starter … wizard). A puzzle counts under the tier it is **generated at**: its room's section difficulty
(`roomDifficulty(section, room)`, `src/game/seeds/enumerateConfigs.ts:63`), so an easier side path on a later floor
counts under its own easier tier. This is the rule the seed demand already uses.

- **Families introduced**: the first tier in which a seeded puzzle family has any rooms. Source: the per-bucket room
  counts of `yarn tsx scripts/puzzleSeeds.ts info`, reused as code, not by parsing its output. Shown against the
  target in `docs/game-design/PUZZLE_FAMILIES.md` §7.1 "Debut cadence" (expert ~8, master ~4, wizard ~2). Only
  seeded families count (no treasure/key-gate), same as §7.1.
- **Puzzles**: rooms per tier, same source.
- **New lock mechanics**: lock mechanics (`mechanismsOf` in `scripts/lockTable.ts`) first used in that tier's locks.
  A tier's locks are the catalogue folder `src/game/locks/<tier>/`, lessons included (builder's call: that folder is
  the tier assignment).
- **Steps per lock**: min / median / max shortest solution length of that tier's locks (`solveLock`, as in
  `lockTable`), and the number of locks failing a check. `-blocked.lock` files are left out of the steps and shown
  as their own count, since they fail a check on purpose (builder's call).
- **Milestone progress**: done / total cards for the chosen milestone.

## The Herdr mod

- `~/.config/herdr-app/mods/progress/` (outside the repo), written like `mods/expert-release`.
- Shown as a pane above the Claude session in the orchestrator tab; a palette entry opens it.
- Refresh: on start, on `watchFolder` of `docs/` and `src/game/locks/`, and on a timer every few minutes (only while
  the window is visible). Metrics and git/gh state may refresh on different rhythms; the builder decides.
- Milestone filter: defaults to the first milestone with open cards; a picker for the others.
- When `yarn progress` fails, the tiles show the error line and the board still renders from `roadmap.md`.
- The `expert-release` sidebar block is removed once this works.

## Left to the builder

- Exact JSON shape of `yarn progress --json` and whether it also prints a readable table without the flag.
- How the script reads the generated world and the lock catalogue (reuse `worldInfo.ts` / `lockTable.ts` code,
  extract shared helpers where needed).
- Tile and card visual detail within Herdr's theme.
- One test for the script's tier tally on made-up locks (never on authored content).
